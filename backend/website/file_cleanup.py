import logging

from django.apps import apps
from django.db import transaction
from django.db.models import FileField
from django.db.models.signals import post_delete, post_save, pre_save
from django.dispatch import receiver

logger = logging.getLogger(__name__)
_SNAPSHOT_ATTR = "_website_file_names_before_save"


def _file_fields(model):
    return tuple(field for field in model._meta.concrete_fields if isinstance(field, FileField))


def _file_name(value):
    if not value:
        return ""
    return str(value)


def _same_storage(left, right):
    if left is right:
        return True

    # Separate instances can still represent the same configured storage.
    if type(left) is not type(right):
        return False
    for attribute in ("location", "base_url", "bucket_name"):
        left_value = getattr(left, attribute, None)
        right_value = getattr(right, attribute, None)
        if left_value != right_value:
            return False
    return True


def _is_referenced(name, storage, using):
    for model in apps.get_models():
        for field in _file_fields(model):
            if not _same_storage(field.storage, storage):
                continue
            if model._base_manager.using(using).filter(**{field.name: name}).exists():
                return True
    return False


def _delete_if_unreferenced(name, storage, using):
    try:
        if _is_referenced(name, storage, using):
            return
        storage.delete(name)
    except Exception:
        # on_commit callbacks run after the DB operation. Storage outages and
        # missing remote files must not turn a successful admin delete into a 500.
        logger.exception("Could not remove unreferenced media file %s", name)


def _schedule_delete(name, storage, using):
    if not name:
        return
    transaction.on_commit(
        lambda: _delete_if_unreferenced(name, storage, using),
        using=using,
        robust=True,
    )


@receiver(pre_save, dispatch_uid="website.snapshot_file_names_before_save")
def snapshot_file_names_before_save(sender, instance, raw=False, using="default", **kwargs):
    if raw or instance.pk is None:
        setattr(instance, _SNAPSHOT_ATTR, {})
        return

    fields = _file_fields(sender)
    if not fields:
        setattr(instance, _SNAPSHOT_ATTR, {})
        return

    values = (
        sender._base_manager.using(using)
        .filter(pk=instance.pk)
        .values(*[field.attname for field in fields])
        .first()
        or {}
    )
    setattr(
        instance,
        _SNAPSHOT_ATTR,
        {field.name: _file_name(values.get(field.attname)) for field in fields},
    )


@receiver(post_save, dispatch_uid="website.delete_replaced_file_names")
def delete_replaced_file_names(
    sender, instance, raw=False, using="default", update_fields=None, **kwargs
):
    if raw:
        return

    previous = getattr(instance, _SNAPSHOT_ATTR, {})
    for field in _file_fields(sender):
        if update_fields is not None and field.name not in update_fields:
            continue
        old_name = previous.get(field.name, "")
        new_name = _file_name(getattr(instance, field.attname))
        if old_name and old_name != new_name:
            _schedule_delete(old_name, field.storage, using)
    setattr(instance, _SNAPSHOT_ATTR, {})


@receiver(post_delete, dispatch_uid="website.delete_files_for_deleted_records")
def delete_files_for_deleted_records(sender, instance, using="default", **kwargs):
    for field in _file_fields(sender):
        name = _file_name(getattr(instance, field.attname))
        if name:
            _schedule_delete(name, field.storage, using)

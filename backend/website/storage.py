import logging
import uuid
from urllib.parse import quote, urljoin

import cloudinary
import cloudinary.uploader
from django.conf import settings
from django.core.files.storage import Storage

logger = logging.getLogger(__name__)
_CLOUDINARY_PREFIX = "cloudinary/"


class CloudinaryMediaStorage(Storage):
    """Cloudinary storage that keeps pre-existing cPanel media URLs working."""

    def _save(self, name, content):
        # Keep the model's upload_to directory and use a unique public ID so
        # saving a new image never overwrites another upload.
        folder = name.rsplit("/", 1)[0] if "/" in name else "misc"
        public_id = f"panti/{folder}/{uuid.uuid4().hex}"
        try:
            result = cloudinary.uploader.upload(
                content,
                public_id=public_id,
                resource_type="image",
                overwrite=False,
                unique_filename=False,
            )
        except Exception:
            logger.exception("Cloudinary image upload failed for folder %s", folder)
            raise
        return f"{_CLOUDINARY_PREFIX}{result['public_id']}"

    def _open(self, name, mode="rb"):
        raise NotImplementedError("Cloudinary files are served by URL and cannot be opened locally.")

    def exists(self, name):
        # New names contain a UUID; no network lookup is needed before upload.
        return False

    def url(self, name):
        if name.startswith(_CLOUDINARY_PREFIX):
            public_id = name[len(_CLOUDINARY_PREFIX):]
            return cloudinary.utils.cloudinary_url(
                public_id,
                secure=True,
                resource_type="image",
                type="upload",
            )[0]

        # Existing database values such as berita/nama.jpeg still point to the
        # cPanel media host, so switching storage does not break old content.
        return urljoin(settings.MEDIA_URL.rstrip("/") + "/", quote(name, safe="/"))

    def delete(self, name):
        if not name or not name.startswith(_CLOUDINARY_PREFIX):
            # Legacy cPanel files cannot be deleted through Cloudinary. Keep
            # them intact and let model deletion complete safely.
            return

        public_id = name[len(_CLOUDINARY_PREFIX):]
        try:
            result = cloudinary.uploader.destroy(
                public_id,
                resource_type="image",
                type="upload",
                invalidate=True,
            )
            if result.get("result") not in {"ok", "not found"}:
                logger.warning("Cloudinary did not delete media object %s", public_id)
        except Exception:
            # File cleanup runs after the database commit and should not turn a
            # successful admin delete into an HTTP 500.
            logger.exception("Cloudinary image deletion failed for %s", public_id)

    def size(self, name):
        raise NotImplementedError("Cloudinary file size is not queried by this storage.")

    def get_accessed_time(self, name):
        raise NotImplementedError

    def get_created_time(self, name):
        raise NotImplementedError

    def get_modified_time(self, name):
        raise NotImplementedError

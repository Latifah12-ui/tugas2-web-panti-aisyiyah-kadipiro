from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Hanya pengguna login dengan is_staff=True.
    Tanpa token -> 401 (dari authenticator), non-staf -> 403."""
    message = "Hanya staf pengurus yang boleh mengakses."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

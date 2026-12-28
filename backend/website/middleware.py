from django.http import HttpResponse
from storages.backends.ftp import FTPStorageException


class FTPStorageFailureMiddleware:
    """Return a clear temporary-storage response instead of an admin 500."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        if request.path.startswith("/admin/") and isinstance(exception, FTPStorageException):
            return HttpResponse(
                "Penyimpanan gambar cPanel sedang tidak dapat diakses. "
                "Data belum tersimpan; coba lagi setelah koneksi storage pulih.",
                status=503,
                content_type="text/plain; charset=utf-8",
            )
        return None

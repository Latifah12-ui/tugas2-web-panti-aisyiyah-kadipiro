import ftplib
import os
from urllib.parse import unquote, urlsplit

from django.core.exceptions import ImproperlyConfigured
from storages.backends.ftp import FTPStorage, FTPStorageException


class CpanelFTPStorage(FTPStorage):
    """FTP storage for cPanel with decoded URL credentials and bounded I/O."""

    def __init__(self, timeout=None, **settings):
        configured_timeout = timeout or os.environ.get("FTP_STORAGE_TIMEOUT", "20")
        try:
            self.timeout = float(configured_timeout)
        except (TypeError, ValueError) as exc:
            raise ImproperlyConfigured("FTP_STORAGE_TIMEOUT must be a number of seconds.") from exc
        super().__init__(**settings)

    def _decode_location(self, location):
        try:
            parsed = urlsplit(location)
            port = parsed.port
        except ValueError as exc:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION is not a valid FTP URL.") from exc

        if parsed.scheme not in {"ftp", "aftp", "ftps"}:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must use ftp:// or ftps://.")
        if not parsed.hostname or port is None or parsed.username is None or parsed.password is None:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must include username, password, host, and port.")

        return {
            "active": parsed.scheme == "aftp",
            "secure": parsed.scheme == "ftps",
            "path": unquote(parsed.path) or "/",
            "host": parsed.hostname,
            "user": unquote(parsed.username),
            "passwd": unquote(parsed.password),
            "port": port,
        }

    def _start_connection(self):
        if self._connection is not None:
            try:
                self._connection.pwd()
                return
            except ftplib.all_errors:
                self._connection = None

        ftp = ftplib.FTP_TLS() if self._config["secure"] else ftplib.FTP()
        ftp.encoding = self.encoding
        try:
            ftp.connect(self._config["host"], self._config["port"], timeout=self.timeout)
            ftp.login(self._config["user"], self._config["passwd"])
            if self._config["secure"]:
                ftp.prot_p()
            if self._config["active"]:
                ftp.set_pasv(False)
            if self._config["path"]:
                ftp.cwd(self._config["path"])
            self._connection = ftp
        except ftplib.all_errors as exc:
            try:
                ftp.close()
            except ftplib.all_errors:
                pass
            raise FTPStorageException(
                f"cPanel FTP connection or login failed (timeout={self.timeout:g}s)."
            ) from exc

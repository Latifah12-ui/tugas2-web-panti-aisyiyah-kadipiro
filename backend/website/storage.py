import ftplib
import logging
import re
from urllib.parse import quote, unquote, urljoin, urlsplit

from django.core.exceptions import ImproperlyConfigured
from storages.backends.ftp import FTPStorage, FTPStorageException

logger = logging.getLogger(__name__)


class CpanelFTPStorage(FTPStorage):
    """django-storages FTP backend for cPanel Explicit FTPS."""

    def __init__(self, timeout=60, **settings):
        try:
            self.timeout = float(timeout)
        except (TypeError, ValueError) as exc:
            raise ImproperlyConfigured("FTP_STORAGE_TIMEOUT must be a number of seconds.") from exc

        if self.timeout <= 0:
            raise ImproperlyConfigured("FTP_STORAGE_TIMEOUT must be greater than zero.")

        super().__init__(**settings)

    @staticmethod
    def _decode_component(value, label):
        if re.search(r"%(?![0-9a-fA-F]{2})", value):
            raise ImproperlyConfigured(
                f"FTP_STORAGE_LOCATION contains invalid URL encoding in its {label}."
            )
        try:
            return unquote(value, errors="strict")
        except UnicodeDecodeError as exc:
            raise ImproperlyConfigured(
                f"FTP_STORAGE_LOCATION contains invalid URL encoding in its {label}."
            ) from exc

    def _decode_location(self, location):
        if not isinstance(location, str) or not location.strip():
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must be a non-empty FTPS URL.")

        try:
            parsed = urlsplit(location.strip())
            port = parsed.port
        except ValueError as exc:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION is not a valid FTP URL.") from exc

        scheme = parsed.scheme.lower()
        if scheme not in {"ftp", "aftp", "ftps"}:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must use ftp:// or ftps://.")
        if not parsed.hostname or port is None:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must include a host and port.")
        if parsed.username is None or parsed.password is None:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must include username and password.")
        if parsed.query or parsed.fragment:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must not contain a query or fragment.")

        user = self._decode_component(parsed.username, "username")
        password = self._decode_component(parsed.password, "password")
        path = self._decode_component(parsed.path, "path") or "/"
        if not user or not password:
            raise ImproperlyConfigured("FTP_STORAGE_LOCATION must include username and password.")

        return {
            "active": scheme == "aftp",
            "secure": scheme == "ftps",
            "path": path,
            "host": parsed.hostname,
            "user": user,
            "passwd": password,
            "port": port,
        }

    def _start_connection(self):
        if self._connection is not None:
            try:
                self._connection.pwd()
                return
            except ftplib.all_errors:
                try:
                    self._connection.close()
                except ftplib.all_errors:
                    pass
                self._connection = None

        ftp = ftplib.FTP_TLS() if self._config["secure"] else ftplib.FTP()
        ftp.encoding = self.encoding
        phase = "connect/read server greeting"

        try:
            # FTP_TLS uses Explicit FTPS: connect in plaintext on port 21,
            # authenticate, then protect the data channel with PROT P.
            ftp.connect(self._config["host"], self._config["port"], timeout=self.timeout)

            phase = "login"
            ftp.login(self._config["user"], self._config["passwd"])

            if self._config["secure"]:
                phase = "enable FTPS data-channel protection"
                ftp.prot_p()

            # cPanel commonly requires passive FTP for the data connection.
            ftp.set_pasv(not self._config["active"])

            if self._config["path"]:
                phase = "open configured FTP directory"
                ftp.cwd(self._config["path"])

            self._connection = ftp
        except ftplib.all_errors as exc:
            self._connection = None
            try:
                ftp.close()
            except ftplib.all_errors:
                pass

            logger.exception(
                "cPanel FTP storage failed during %s (host=%s, port=%s, path=%s, timeout=%ss)",
                phase,
                self._config["host"],
                self._config["port"],
                self._config["path"],
                self.timeout,
            )
            raise FTPStorageException(
                f"cPanel FTP storage failed during {phase} for "
                f"{self._config['host']}:{self._config['port']}."
            ) from exc

    def disconnect(self):
        connection = self._connection
        self._connection = None
        if connection is None:
            return

        try:
            connection.quit()
        except ftplib.all_errors:
            # The file transfer may already have succeeded; don't convert a
            # failed graceful QUIT into a failed admin save.
            logger.warning(
                "cPanel FTP storage could not close the session cleanly (host=%s, port=%s)",
                self._config["host"],
                self._config["port"],
                exc_info=True,
            )
            try:
                connection.close()
            except ftplib.all_errors:
                pass

    def url(self, name):
        if self.base_url is None:
            raise ValueError("This file is not accessible via a URL.")
        return urljoin(self.base_url, quote(name, safe="/")).replace("\\", "/")

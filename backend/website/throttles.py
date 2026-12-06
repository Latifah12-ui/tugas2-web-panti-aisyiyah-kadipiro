from rest_framework.throttling import ScopedRateThrottle


class PesanThrottle(ScopedRateThrottle):
    scope = "pesan"


class DonasiThrottle(ScopedRateThrottle):
    scope = "donasi"

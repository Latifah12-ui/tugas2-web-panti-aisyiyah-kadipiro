from rest_framework.throttling import ScopedRateThrottle


class PesanThrottle(ScopedRateThrottle):
    scope = "pesan"

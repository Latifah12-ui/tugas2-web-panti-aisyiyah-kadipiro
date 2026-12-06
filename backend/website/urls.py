from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("pengurus", views.PengurusViewSet, basename="pengurus")
router.register("layanan", views.LayananViewSet, basename="layanan")
router.register("berita", views.BeritaViewSet, basename="berita")
router.register("agenda", views.AgendaViewSet, basename="agenda")
router.register("tautan", views.TautanViewSet, basename="tautan")
router.register("kebutuhan-donasi", views.KebutuhanDonasiViewSet, basename="kebutuhan-donasi")
router.register("cara-donasi", views.CaraDonasiViewSet, basename="cara-donasi")
router.register("kelola/berita", views.BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/pesan", views.PesanKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", views.ProfilView.as_view(), name="profil"),
    path("pesan/", views.PesanCreateView.as_view(), name="pesan"),
    path("konfirmasi-donasi/", views.KonfirmasiDonasiCreateView.as_view(), name="konfirmasi-donasi"),
    path("", include(router.urls)),
]

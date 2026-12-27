from django.http import Http404
from django.utils import timezone
from rest_framework import filters, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.generics import CreateAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (Agenda, Berita, CaraDonasi, KonfirmasiDonasi, KebutuhanDonasi,
                     Layanan, Pengurus, Pesan, Profil, Tautan)
from .permissions import IsStaffUser
from .serializers import (AgendaSerializer, BeritaKelolaSerializer, BeritaListSerializer,
                          BeritaSerializer, CaraDonasiSerializer, KonfirmasiDonasiSerializer,
                          KebutuhanDonasiSerializer, LayananSerializer, PengurusSerializer,
                          PesanCreateSerializer, PesanKelolaSerializer, ProfilSerializer,
                          TautanSerializer)
from .throttles import DonasiThrottle, PesanThrottle


class ProfilView(APIView):
    serializer_class = ProfilSerializer

    def get(self, request):
        obj = Profil.objects.first()
        if obj is None:
            raise Http404
        return Response(ProfilSerializer(obj, context={"request": request}).data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    lookup_field = "slug"


class BeritaPagination(PageNumberPagination):
    page_size = 6


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Berita.objects.none()
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.terbit()

    def get_serializer_class(self):
        return BeritaSerializer if self.action == "retrieve" else BeritaListSerializer


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Agenda.objects.all()
    serializer_class = AgendaSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        waktu = self.request.query_params.get("waktu")
        now = timezone.now()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=now).order_by("waktu_mulai")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=now).order_by("-waktu_mulai")
        return qs


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tautan.objects.all()
    serializer_class = TautanSerializer


class KebutuhanDonasiViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = KebutuhanDonasi.objects.filter(ditampilkan=True)
    serializer_class = KebutuhanDonasiSerializer


class CaraDonasiViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CaraDonasi.objects.filter(aktif=True)
    serializer_class = CaraDonasiSerializer


class PesanCreateView(CreateAPIView):
    queryset = Pesan.objects.none()
    serializer_class = PesanCreateSerializer
    throttle_classes = [PesanThrottle]
    throttle_scope = "pesan"


class KonfirmasiDonasiCreateView(CreateAPIView):
    queryset = KonfirmasiDonasi.objects.none()
    serializer_class = KonfirmasiDonasiSerializer
    throttle_classes = [DonasiThrottle]
    throttle_scope = "donasi"
    parser_classes = [MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({"detail": "Konfirmasi donasi diterima."}, status=201)


# ---- kelola (staf) ----
class BeritaKelolaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all()
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class PesanKelolaViewSet(
    mixins.DestroyModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Pesan.objects.all()
    serializer_class = PesanKelolaSerializer
    permission_classes = [IsStaffUser]

    @action(detail=True, methods=["post"], url_path="baca")
    def baca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        return Response(self.get_serializer(pesan).data)

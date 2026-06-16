from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (LoginView, PatientViewSet, AppointmentViewSet, InvoiceViewSet, PaymentViewSet, UserViewSet,
                    MedicalRecordViewSet, LabRequestViewSet, LabResultViewSet, DrugViewSet,
                    PrescriptionViewSet, PrescriptionItemViewSet, ReferralViewSet)
from .serializers import UserSerializer


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

router = DefaultRouter()
router.register('patients', PatientViewSet)
router.register('appointments', AppointmentViewSet)
router.register('invoices', InvoiceViewSet)
router.register('payments', PaymentViewSet)
router.register('users', UserViewSet)
router.register('medical-records', MedicalRecordViewSet)
router.register('lab-requests', LabRequestViewSet)
router.register('lab-results', LabResultViewSet)
router.register('drugs', DrugViewSet)
router.register('prescriptions', PrescriptionViewSet)
router.register('prescription-items', PrescriptionItemViewSet)
router.register('referrals', ReferralViewSet)

urlpatterns = [
    path('auth/token/', LoginView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', CurrentUserView.as_view(), name='current_user'),
    path('', include(router.urls)),
]

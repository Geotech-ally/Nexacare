from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (PatientViewSet, AppointmentViewSet, InvoiceViewSet, PaymentViewSet, UserViewSet,
                    MedicalRecordViewSet, LabRequestViewSet, LabResultViewSet, DrugViewSet,
                    PrescriptionViewSet, PrescriptionItemViewSet, ReferralViewSet)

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
    path('', include(router.urls)),
]

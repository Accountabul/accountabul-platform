import os
from io import BytesIO
from django.http import HttpResponse
from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, CreateModelMixin
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate
from leadgen.users.models import UserProfile, Vendor, Buyer
from leadgen.services.models import Service
from leadgen.billing.models import Invoice
from leadgen.billing.api.serializers.invoice_serializers import InvoiceSerializer
from leadgen.billing.utils.invoice_creation import generate_invoice

class InvoiceViewSet(ListModelMixin, RetrieveModelMixin, CreateModelMixin, GenericViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    
    def create(self, request, *args, **kwargs):
        vendor_id = request.data.get('vendor_id')
        buyer_name = request.data.get('buyer_name')
        buyer_address = request.data.get('buyer_address')
        service_id = request.data.get('service_id')
        items = request.data.get('items', [])
        taxes = request.data.get('taxes', [])
        due_date = request.data.get("due_date")
        notes = request.data.get("notes")
       
        vendor = get_object_or_404(Vendor, id=vendor_id)
        service = get_object_or_404(Service, id=service_id)
       
        invoice = Invoice.objects.create(
            vendor=vendor,
            buyer_name=buyer_name,
            buyer_address=buyer_address,
            service=service,
            items=items,
            taxes=taxes,
            due_date=due_date,
            notes=notes
        )
       
        return Response({"invoice_id": invoice.id}, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['get'])
    def download_pdf(self, request, pk=None):
        invoice = get_object_or_404(Invoice, id=pk)
       
        invoice_data = {
            "vendor": {
                "name": invoice.vendor.company_name,
                "address": invoice.vendor.company_location,
                "contact": invoice.vendor.user.phone_number,
            },
            "recipient": {
                "name": invoice.buyer_name,
                "address": invoice.buyer_address,
            },
            "invoice_details": {
                "number": invoice.id,
                "date": invoice.created_at.strftime("%Y-%m-%d"),
                "due_date": invoice.due_date.strftime("%Y-%m-%d") if invoice.due_date else None,
            },
            "items": invoice.items,
            "taxes": invoice.taxes,
            "notes": invoice.notes,
        }
       
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        generate_invoice(invoice_data, output_filename=buffer)
       
        buffer.seek(0)
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="invoice_{invoice.id}.pdf"'
        return response
   
    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        invoice = get_object_or_404(Invoice, id=pk)
        serializer = self.get_serializer(invoice)
        return Response(serializer.data, status=status.HTTP_200_OK)
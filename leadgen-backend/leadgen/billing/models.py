import uuid
from django.db import models
from leadgen.tenant.models import BaseModel
from leadgen.users.models import UserProfile, Vendor, Buyer
from leadgen.services.models import Service

class Invoice(BaseModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='invoice_vendor')
    buyer_name = models.CharField(max_length=255)
    buyer_address = models.TextField()
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='invoice_service')
    items = models.JSONField(default=list)
    taxes = models.JSONField(default=list)
    notes = models.TextField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = "invoice"
    
    def __str__(self):
        return f"Invoice {self.id}"
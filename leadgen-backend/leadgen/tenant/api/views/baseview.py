from rest_framework.viewsets import ViewSet
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError, PermissionDenied
from django.core.exceptions import ObjectDoesNotExist
from leadgen.tenant.models import Tenant

class BaseViewSet(ViewSet):
    tenant_id = None
    tenant = None

    def initial(self, request, *args, **kwargs):
        """ Extracts tenant_id and validates if the tenant is active. """
        super().initial(request, *args, **kwargs)
        
        self.tenant_id = self.request.query_params.get("tenant_id")

        if not self.tenant_id:
            raise ValidationError({"error": "Tenant ID is required"})

        try:
            self.tenant = Tenant.objects.get(id=self.tenant_id)
            if self.tenant.status != "active" :
                raise PermissionDenied({"error": "Tenant is inactive"})
        except ObjectDoesNotExist:
            raise ValidationError({"error": "Tenant not found"})

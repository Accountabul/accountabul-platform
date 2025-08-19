from rest_framework.exceptions import ValidationError

from leadgen.common.constants import ALLOWED_TENANT_IDS


def validate_tenant_id(tenant_id):
    if not tenant_id:
        raise ValidationError({"tenantId": "The 'tenantId' query parameter is mandatory."})

    if tenant_id not in ALLOWED_TENANT_IDS:
        raise ValidationError({"tenantId": f"The provided 'tenantId' ({tenant_id}) is not valid."})

    return tenant_id

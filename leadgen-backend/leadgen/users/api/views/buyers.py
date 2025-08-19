from rest_framework import status as HTTP_STATUS
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, CreateModelMixin
from rest_framework.pagination import LimitOffsetPagination
from leadgen.users.models import *
from leadgen.users.api.serializers.serializers import BuyerSerializer
from leadgen.tenant.api.views.baseview import BaseViewSet

class CustomPagination(LimitOffsetPagination):
    default_limit = 10
    max_limit = 100

class BuyerViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin):
    serializer_class = BuyerSerializer
    pagination_class = CustomPagination

    def get_queryset(self):
        """Filter buyers by tenant ID"""
        tenant_id = self.tenant_id
        tenant = self.tenant

        return Buyer.objects.filter(user__tenant_id=tenant_id).select_related("user").order_by("created_at")

    def create(self, request, *args, **kwargs):
        """Create a new buyer profile with tenant ID"""
        tenant_id = self.tenant_id
        tenant = self.tenant

        user_id = request.data.get("user_id")
        if not user_id:
            return Response({"error": "user_id is required"}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        try:
            user = UserProfile.objects.get(id=user_id, tenant_id=tenant_id)
        except UserProfile.DoesNotExist:
            return Response({"error": "Invalid user or tenant mismatch"}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        request.data["user"] = user.id
        request.data["tenant_id"] = tenant_id
        
        return super().create(request, *args, **kwargs)

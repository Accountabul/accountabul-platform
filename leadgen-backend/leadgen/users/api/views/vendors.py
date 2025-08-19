from rest_framework import status as HTTP_STATUS
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import (
    ListModelMixin, 
    RetrieveModelMixin, 
    CreateModelMixin,
    UpdateModelMixin
)

from rest_framework.pagination import LimitOffsetPagination
from leadgen.users.models import *
from leadgen.tenant.api.views.baseview import BaseViewSet
from rest_framework import viewsets
from leadgen.services.api.serializers.serializers import *


class CustomPagination(LimitOffsetPagination):
    default_limit = 10
    max_limit = 100

class VendorViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin):
    serializer_class = VendorSerializer
    pagination_class = CustomPagination

    def get_queryset(self):
        """Filter vendors by tenant ID"""
        tenant_id = self.tenant_id
        tenant = self.tenant

        return Vendor.objects.filter(user__tenant_id=tenant_id).select_related("user").order_by("created_at")

    def create(self, request, *args, **kwargs):
        """Create a new vendor profile with tenant ID"""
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

    def update(self, request, *args, **kwargs):
        """update vendor profile while enforcing tenant ownership."""
        tenant_id = self.tenant_id
        instance = self.get_object()

        request.data["tenant_id"] = tenant_id
        request.data["user_id"] = instance.user.id

        if str(instance.user.tenant_id) != str(tenant_id):
            return Response(
                {"error": "Vendor does not belong to this tenant"}, 
                status=HTTP_STATUS.HTTP_403_FORBIDDEN
            )

        return super().update(request, *args, **kwargs)

    def list(self, request, *args, **kwargs):
        """
        List all vendors for the current tenant.
        Optionally filter by vendors with ACS ID using ?has_acs=true
        """
        has_acs = request.query_params.get('has_acs', '').lower() == 'true'
        queryset = self.filter_queryset(self.get_queryset())
        
        if has_acs:
            queryset = queryset.exclude(acs_user_id__isnull=True).exclude(acs_user_id__exact='')
        
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
            
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class VendorPortfolioViewSet(viewsets.ViewSet):
    def retrieve(self, request, pk):
        try:
            vendor = Vendor.objects.get(id=pk)
        except Vendor.DoesNotExist:
            raise NotFound({"error": "Vendor not found"})

        services = Service.objects.filter(vendor=vendor)
        projects = Project.objects.filter(vendor=vendor)

        vendor_data = VendorSerializer(vendor).data
        services_data = ServiceSerializer(services, many=True).data
        projects_data = ProjectSerializer(projects, many=True).data

        # Fetch all media related to services and projects in one query for efficiency
        service_media = Media.objects.filter(service__in=services)
        project_media = Media.objects.filter(project__in=projects)

        service_media_dict = {}
        for media in service_media:
            service_media_dict.setdefault(str(media.service.id), []).append({
                "id": str(media.id),
                "media_type": media.media_type,
                "media_url": media.media_url
            })

        project_media_dict = {}
        for media in project_media:
            project_media_dict.setdefault(str(media.project.id), []).append({
                "id": str(media.id),
                "media_type": media.media_type,
                "media_url": media.media_url
            })

        for service in services_data:
            service["media"] = service_media_dict.get(str(service["id"]), [])

        for project in projects_data:
            project["media"] = project_media_dict.get(str(project["id"]), [])

        return Response({
            "vendor": vendor_data,
            "services": services_data,
            "projects": projects_data
        })

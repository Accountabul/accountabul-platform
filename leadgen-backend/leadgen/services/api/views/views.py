from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin, DestroyModelMixin
from rest_framework.pagination import LimitOffsetPagination
from rest_framework.response import Response
from rest_framework import status as HTTP_STATUS
from drf_yasg.utils import swagger_auto_schema

from leadgen.services.models import Service, Media, Category, Project
from leadgen.services.api.serializers.serializers import (
    ServiceSerializer, 
    MediaSerializer,
    CategorySerializer,
    ProjectSerializer
)
from leadgen.users.models import Vendor
from leadgen.tenant.models import Tenant

from leadgen.tenant.api.views.baseview import BaseViewSet


class CustomPagination(LimitOffsetPagination):
    default_limit = 10
    max_limit = 100


class ServiceViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin, DestroyModelMixin):
    serializer_class = ServiceSerializer
    pagination_class = CustomPagination

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant

        is_predefined = self.request.query_params.get("is_predefined", "false").lower() == "true"
        vendor_id = self.request.query_params.get("vendor_id")
        category_id = self.request.query_params.get("category_id")

        if is_predefined and not vendor_id :
            return Service.objects.filter(vendor__isnull=True).order_by("created_at")
        
        if vendor_id and not category_id:
            return Service.objects.filter(vendor_id=vendor_id).order_by("created_at")
        
        if vendor_id and category_id:
            return Service.objects.filter(vendor_id=vendor_id, category=category_id).order_by("created_at")
        
        if not vendor_id and category_id:
            return Service.objects.filter(category=category_id).order_by("created_at")
        
        return Service.objects.filter(tenant_id=tenant_id).order_by("created_at")

    @swagger_auto_schema(responses={200: ServiceSerializer(many=True)})
    def list(self, request, *args, **kwargs):
        """Fetch paginated list of services (tenant-specific or predefined)"""
        tenant_id = self.tenant_id
        tenant = self.tenant

        is_predefined = request.query_params.get("is_predefined", "false").lower() == "true"

        return super().list(request, *args, **kwargs)

    @swagger_auto_schema(responses={200: ServiceSerializer(many=False)})
    def retrieve(self, request, *args, **kwargs):
        """Retrieve a service along with its media files."""
        instance = self.get_object()
        data = self.get_serializer(instance).data

        # Fetch associated media
        media_files = Media.objects.filter(service=instance).values("id", "media_url", "media_type")
        data["media"] = list(media_files)  # Attach media files to response

        return Response(data)

    @swagger_auto_schema(request_body=ServiceSerializer, responses={201: ServiceSerializer(many=False)})
    def create(self, request, *args, **kwargs):
        """Create a new service"""
        tenant_id = self.tenant_id
        tenant = self.tenant
        
        request.data["tenant_id"] = tenant_id
        return super().create(request, *args, **kwargs)
    
    def update(self, request, *args, **kwargs):
        """Ensure project updates maintain the correct tenant association"""
        tenant_id = self.tenant_id
        instance = self.get_object()

        if str(instance.vendor.user.tenant.id) != str(tenant_id):
            return Response({"error": "Invalid tenant or vendor mismatch"}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        kwargs['partial'] = True

        return super().update(request, *args, **kwargs)
    
    def destroy(self, request, *args, **kwargs):
        """Delete a project after verifying tenant association"""
        tenant_id = self.tenant_id
        instance = self.get_object()

        if str(instance.tenant.id) != str(tenant_id):
            return Response(
                {"error": "Invalid tenant or vendor mismatch"}, 
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )

        instance.delete()
        return Response({"message" : "service deleted successfully."},status=HTTP_STATUS.HTTP_204_NO_CONTENT)

class CategoryViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin):
    serializer_class = CategorySerializer
    pagination_class = CustomPagination

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant

        if not tenant_id:
            return Category.objects.none()

        queryset = Category.objects.filter(tenant_id=tenant_id)
        
        return queryset.order_by('created_at')

    @swagger_auto_schema(responses={200: CategorySerializer(many=True)})
    def list(self, request, *args, **kwargs):
        """Fetch paginated list of categories"""
        tenant_id = self.tenant_id
        tenant = self.tenant

        print(tenant)
        if not tenant_id :
            return Response(
                {"error": "Tenant ID is required."},
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )
        return super().list(request, *args, **kwargs)

    @swagger_auto_schema(responses={200: CategorySerializer(many=False)})
    def retrieve(self, request, *args, **kwargs):
        """Retrieve a single category by ID"""
        return super().retrieve(request, *args, **kwargs)

    @swagger_auto_schema(request_body=CategorySerializer, responses={201: CategorySerializer(many=False)})
    def create(self, request, *args, **kwargs):
        """Create a new category"""
        tenant_id = self.tenant_id
        tenant = self.tenant

        if not tenant_id:
            return Response(
                {"error": "Tenant ID is required in query parameters."}, 
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )
        return super().create(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        """Update a category, allowing partial updates."""
        tenant_id = self.tenant_id
        tenant = self.tenant

        if not tenant_id:
            return Response(
                {"error": "Tenant ID is required in query parameters."}, 
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )

        kwargs["partial"] = True
        return super().update(request, *args, **kwargs)

class ProjectViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin, DestroyModelMixin):
    serializer_class = ProjectSerializer
    pagination_class = CustomPagination

    def get_queryset(self):
        """Filter projects by tenant ID and related vendor"""
        tenant_id = self.tenant_id
        vendor_id = self.request.query_params.get("vendor_id")

        if vendor_id:
            try:
                vendor = Vendor.objects.get(id=vendor_id, tenant_id=tenant_id)
                return Project.objects.filter(vendor__user__tenant_id=tenant_id, vendor_id=vendor_id).select_related("vendor").order_by("created_at")
            except :
                return Project.objects.none()

        return Project.objects.filter(vendor__user__tenant_id=tenant_id).select_related("vendor").order_by("created_at")

    def create(self, request, *args, **kwargs):
        """Create a new project associated with a vendor"""
        tenant_id = self.tenant_id
        print(tenant_id)
        vendor_id = request.data.get("vendor_id")

        if not vendor_id:
            return Response({"error": "vendor_id is required"}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        try:
            vendor = Vendor.objects.get(id=vendor_id, user__tenant_id=tenant_id)
        except Vendor.DoesNotExist:
            return Response({"error": "Invalid vendor or tenant mismatch"}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        request.data["vendor"] = vendor.id
        request.data["tenant_id"] = tenant_id
        return super().create(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        """Ensure project updates maintain the correct tenant association"""
        tenant_id = self.tenant_id
        instance = self.get_object()

        if str(instance.vendor.user.tenant.id) != str(tenant_id):
            return Response({"error": "Invalid tenant or vendor mismatch"}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        kwargs['partial'] = True

        return super().update(request, *args, **kwargs)

    def retrieve(self, request, *args, **kwargs):
        """Retrieve a project along with its media files."""
        instance = self.get_object()
        data = self.get_serializer(instance).data

        # Fetch associated media
        media_files = Media.objects.filter(project=instance).values("id", "media_url", "media_type")
        data["media"] = list(media_files)

        return Response(data)
    
    def destroy(self, request, *args, **kwargs):
        """Delete a project after verifying tenant association"""
        tenant_id = self.tenant_id
        instance = self.get_object()

        if str(instance.tenant.id) != str(tenant_id):
            return Response(
                {"error": "Invalid tenant or vendor mismatch"}, 
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )

        instance.delete()
        return Response({"message" : "project deleted successfully."},status=HTTP_STATUS.HTTP_204_NO_CONTENT)

class MediaViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin, DestroyModelMixin):
    serializer_class = MediaSerializer
    pagination_class = CustomPagination
    lookup_field = "pk"

    def get_queryset(self):
        """Filter media by tenant ID, service ID, or project ID."""
        tenant_id = self.tenant_id
        service_id = self.request.query_params.get("service_id")
        project_id = self.request.query_params.get("project_id")

        queryset = Media.objects.filter(tenant_id=tenant_id)

        if service_id:
            queryset = queryset.filter(service_id=service_id)
        if project_id:
            queryset = queryset.filter(project_id=project_id)

        return queryset

    def create(self, request, *args, **kwargs):
        """Create media for either a service or a project."""
        tenant_id = self.tenant_id
        request.data["tenant_id"] = tenant_id

        # Ensure only one of service_id or project_id is provided
        service_id = request.data.get("service_id")
        project_id = request.data.get("project_id")

        if not service_id and not project_id:
            return Response({"error": "Either 'service_id' or 'project_id' must be provided."}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)
        if service_id and project_id:
            return Response({"error": "A media file can belong to only one: 'service' or 'project'."}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        media_type = request.data.get("media_type")
        image_urls = request.data.get("image_urls", [])
        video_urls = request.data.get("video_urls", [])
        document_urls = request.data.get("document_urls", [])
        
        created_media = []

        # Process image URLs
        if image_urls:
            for url in image_urls:
                media_data = request.data.copy()
                media_data["media_url"] = url
                media_data["media_type"] = "image"
                serializer = self.get_serializer(data=media_data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                created_media.append(serializer.data)

        # Process video URLs
        if video_urls:
            for url in video_urls:
                media_data = request.data.copy()
                media_data["media_url"] = url
                media_data["media_type"] = "video"
                serializer = self.get_serializer(data=media_data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                created_media.append(serializer.data)

        # Process document URLs
        if document_urls:
            for url in document_urls:
                media_data = request.data.copy()
                media_data["media_url"] = url
                media_data["media_type"] = "document"
                serializer = self.get_serializer(data=media_data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                created_media.append(serializer.data)

        if created_media:
            return Response(created_media, status=HTTP_STATUS.HTTP_201_CREATED)
        
        return Response({"error": "No valid media URLs provided for the specified media type."}, 
                       status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

    def update(self, request, pk):
        """Update media by deleting existing ones and creating new ones for a service or project."""
        tenant_id = self.tenant_id
        instance_id = pk
        service_id = None
        project_id = None

        try:
            service = Service.objects.get(id=instance_id)
            service_id = instance_id
        except Service.DoesNotExist:
            try:
                project = Project.objects.get(id=instance_id)
                project_id = instance_id
            except Project.DoesNotExist:
                return Response({"error": "Invalid service or project ID."},
                              status=HTTP_STATUS.HTTP_400_BAD_REQUEST)


        if not service_id and not project_id:
            return Response({"error": "Either 'service_id' or 'project_id' must be provided."}, 
                            status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        # Delete existing media for service or project
        if service_id:
            Media.objects.filter(service_id=service_id, tenant_id=tenant_id).delete()
        else:
            Media.objects.filter(project_id=project_id, tenant_id=tenant_id).delete()

        image_urls = request.data.get("image_urls", [])
        video_urls = request.data.get("video_urls", [])
        document_urls = request.data.get("document_urls", [])

        created_media = []

        # Process image URLs
        for url in image_urls:
            media_data = {
                "tenant_id": tenant_id,
                "service_id": service_id,
                "project_id": project_id,
                "media_url": url,
                "media_type": "image",
            }
            serializer = self.get_serializer(data=media_data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            created_media.append(serializer.data)

        # Process video URLs
        for url in video_urls:
            media_data = {
                "tenant_id": tenant_id,
                "service_id": service_id,
                "project_id": project_id,
                "media_url": url,
                "media_type": "video",
            }
            serializer = self.get_serializer(data=media_data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            created_media.append(serializer.data)

        # Process document URLs
        for url in document_urls:
            media_data = {
                "tenant_id": tenant_id,
                "service_id": service_id,
                "project_id": project_id,
                "media_url": url,
                "media_type": "document",
            }
            serializer = self.get_serializer(data=media_data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            created_media.append(serializer.data)

        if created_media:
            return Response(created_media, status=HTTP_STATUS.HTTP_201_CREATED)

        return Response({"error": "No valid media URLs provided."}, status=HTTP_STATUS.HTTP_400_BAD_REQUEST)


    def destroy(self, request, *args, **kwargs):
        """Delete media files based on service_id or project_id."""
        tenant_id = self.tenant_id
        service_id = request.query_params.get("service_id")
        project_id = request.query_params.get("project_id")

        if not service_id and not project_id:
            return Response({"error": "Either service_id or project_id must be provided"}, 
                          status=HTTP_STATUS.HTTP_400_BAD_REQUEST)

        if service_id:
            Media.objects.filter(service_id=service_id, tenant_id=tenant_id).delete()
        else:
            Media.objects.filter(project_id=project_id, tenant_id=tenant_id).delete()

        return Response({"message": "Media deleted successfully!"}, status=HTTP_STATUS.HTTP_204_NO_CONTENT)

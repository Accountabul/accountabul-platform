from django.contrib.postgres.aggregates import ArrayAgg
from drf_yasg.utils import swagger_auto_schema
from rest_framework import status as HTTP_STATUS
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

from .serializers import BlogListResSerializer, BlogDetailResSerializer
from ..models import Blog
from ...common.custom_exception import ValidationException
from ...common.libs.utils import get_request_attributes
from ...common.pagination import CustomLimitOffsetPagination
from ...common.utils import validate_tenant_id


class BlogViewSet(GenericViewSet):
    serializer_class = BlogListResSerializer
    queryset = Blog.objects.all()
    pagination_class = CustomLimitOffsetPagination

    def get_filtered_queryset(self, tenant_id):
        return Blog.objects.values(
            "id",
            "title",
            "subtitle",
            "slug",
            "tenant_id"
        ).annotate(
            tags=ArrayAgg("tags__name", distinct=True)
        ).filter(tenant_id=tenant_id).order_by("created_at")

    def get_filtered_retrieve_queryset(self, pk, tenant_id):
        try:
            return Blog.objects.values(
                "id",
                "title",
                "subtitle",
                "slug",
                "content",
                "created_at",
                "updated_at",
            ).annotate(
                tags=ArrayAgg("tags__name", distinct=True)
            ).get(pk=pk, tenant_id=tenant_id)
        except Blog.DoesNotExist:
            raise ValidationException(
                {"detail": "Blog not found for the given tenant ID."},
                code=HTTP_STATUS.HTTP_404_NOT_FOUND
            )

    @swagger_auto_schema(
        responses={200: BlogListResSerializer(many=True)})
    def list(self, request, *args, **kwargs):
        tenant_id = self.request.query_params.get("tenantId", None)
        tenant_id = validate_tenant_id(tenant_id)

        user, data, query_params, path, url = get_request_attributes(request)
        queryset = self.get_filtered_queryset(tenant_id)

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data, status=HTTP_STATUS.HTTP_200_OK)

    @swagger_auto_schema(
        responses={200: BlogDetailResSerializer(many=False)})
    def retrieve(self, request, pk):
        tenant_id = self.request.query_params.get("tenantId", None)
        tenant_id = validate_tenant_id(tenant_id)

        user, data, query_params, path, url = get_request_attributes(request)
        queryset = self.get_filtered_retrieve_queryset(pk, tenant_id)
        serializer = BlogDetailResSerializer(queryset)
        return Response(serializer.data, status=HTTP_STATUS.HTTP_200_OK)

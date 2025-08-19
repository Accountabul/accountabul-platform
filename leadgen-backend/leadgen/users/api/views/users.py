import logging
from azure.communication.identity import CommunicationIdentityClient
from django.conf import settings
from django.db import transaction
from rest_framework import status as HTTP_STATUS
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, CreateModelMixin
from rest_framework.pagination import LimitOffsetPagination

from leadgen.common.libs.utils import get_user_sub_from_request, get_user_email_from_request
from leadgen.users.models import UserProfile, Vendor, Buyer
from leadgen.users.api.serializers.serializers import UserProfileSerializer, VendorSerializer, BuyerSerializer
from leadgen.tenant.api.views.baseview import BaseViewSet

logger = logging.getLogger(__name__)

class CustomPagination(LimitOffsetPagination):
    default_limit = 10
    max_limit = 100


class UserProfileViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin):
    serializer_class = UserProfileSerializer
    pagination_class = CustomPagination

    def get_queryset(self):
        tenant_id = self.tenant_id

        user_id = self.request.query_params.get("user_id")
        auth_id = self.request.query_params.get("auth_id")
        
        queryset = UserProfile.objects.filter(tenant_id=tenant_id)

        if user_id:
            queryset = queryset.filter(id=user_id)
        elif auth_id:
            queryset = queryset.filter(auth_id=auth_id)

        return queryset

    def create(self, request, *args, **kwargs):
        """
        Create or get a user profile based on auth_id.
        If the user exists, return the existing user.
        If not, create a new user with the provided data.
        """
        logger.info("Create user request received", extra={"data": request.data})
        
        tenant_id = self.tenant_id
        role = request.data.get("role")
        
        if role not in ["buyer", "vendor", "both"]:
            return Response(
                {"error": "Invalid role. Choose from 'buyer', 'vendor', or 'both'."},
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                # Get or create user
                # auth_id = request.data.get("auth_id")
                auth_id = get_user_sub_from_request(request)
                user_email = get_user_email_from_request(request)
                if not auth_id:
                    return Response(
                        {"error": "auth_id is required"},
                        status=HTTP_STATUS.HTTP_400_BAD_REQUEST
                    )

                # Prepare user data
                user_data = {
                    "name": request.data.get("name", ""),
                    "email": user_email,
                    "phone_number": request.data.get("phone_number", ""),
                    "address": request.data.get("address", ""),
                    "tenant_id": tenant_id,
                    "auth_id": auth_id
                }

                # Get or create user
                user, created = UserProfile.objects.get_or_create(
                    auth_id=auth_id,
                    tenant_id=tenant_id,
                    defaults=user_data
                )

                # If user already exists, update their information
                if not created:
                    for key, value in user_data.items():
                        setattr(user, key, value)
                    user.save()

                # Handle role-based creation
                if role in ["buyer", "both"] and not hasattr(user, 'buyer'):
                    buyer_acs_id = self._create_acs_user()
                    Buyer.objects.create(user=user, tenant_id=tenant_id, acs_user_id=buyer_acs_id)

                if role in ["vendor", "both"] and not hasattr(user, 'vendor'):
                    vendor_acs_id = self._create_acs_user()
                    Vendor.objects.create(user=user, tenant_id=tenant_id, acs_user_id=vendor_acs_id)

                # Serialize response
                serializer = self.get_serializer(user)
                response_data = serializer.data
                response_data["was_created"] = created

                logger.info(f"User {'created' if created else 'retrieved'} successfully", 
                          {"user_id": user.id, "auth_id": auth_id})
                
                return Response(
                    response_data,
                    status=HTTP_STATUS.HTTP_201_CREATED if created else HTTP_STATUS.HTTP_200_OK
                )

        except Exception as e:
            import traceback
            logger.error(f"Error creating/retrieving user: {str(e)}", 
                        exc_info=True,
                        extra={"auth_id": request.data.get("auth_id")})
            
            return Response(
                {"error": str(e), "trace": traceback.format_exc()},
                status=HTTP_STATUS.HTTP_400_BAD_REQUEST
            )

    def retrieve(self, request, *args, **kwargs):
        """Retrieve a user with buyer and vendor details"""
        instance = self.get_object()
        data = self.get_serializer(instance).data

        data['buyer'] = None
        data['vendor'] = None

        if hasattr(instance, 'buyer'):
            buyer_data = BuyerSerializer(instance.buyer).data
            buyer_data.pop('user', None)
            data['buyer'] = buyer_data

        if hasattr(instance, 'vendor'):
            vendor_data = VendorSerializer(instance.vendor).data
            vendor_data.pop('user', None)
            data['vendor'] = vendor_data

        return Response(data)

    def list(self, request, *args, **kwargs):
        """List all users with minimal data, and include buyer/vendor only if user_id or auth_id is provided."""
        queryset = self.get_queryset()
        user_id = request.query_params.get("user_id")
        auth_id = request.query_params.get("auth_id")

        if user_id or auth_id:
            try:
                user = queryset.get()
            except UserProfile.DoesNotExist:
                return Response({"error": "User not found"}, status=HTTP_STATUS.HTTP_404_NOT_FOUND)

            data = self.get_serializer(user).data
            data["buyer"] = None
            data["vendor"] = None

            if hasattr(user, "buyer"):
                buyer_data = BuyerSerializer(user.buyer).data
                buyer_data.pop("user", None)
                data["buyer"] = buyer_data

            if hasattr(user, "vendor"):
                vendor_data = VendorSerializer(user.vendor).data
                vendor_data.pop("user", None)
                data["vendor"] = vendor_data

            return Response(data)

        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page if page is not None else queryset, many=True)
        return self.get_paginated_response(serializer.data) if page is not None else Response(serializer.data)

        # ACS client and  user creation

    def get_identity_client(self):
        return CommunicationIdentityClient.from_connection_string(settings.ACS_CONNECTION_STRING)

    def _create_acs_user(self):
        identity_client = self.get_identity_client()
        acs_user = identity_client.create_user()
        return acs_user.properties["id"]

from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, CreateModelMixin
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from leadgen.forms.models import FormGroup, Form, FormFormGroup, Option, UserResponse
from leadgen.forms.api.serializers.serializers import (
    FormGroupSerializer, FormSerializer, FormFormGroupSerializer, OptionSerializer, UserResponseSerializer
)
from rest_framework.viewsets import ReadOnlyModelViewSet
from leadgen.services.models import Service, Category
from leadgen.services.api.serializers.serializers import ServiceSerializer
from rest_framework import status

from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin

from leadgen.tenant.api.views.baseview import BaseViewSet
from leadgen.tenant.models import Tenant
from leadgen.users.models import UserProfile
from leadgen.services.models import Category
from leadgen.forms.models import FormGroup

from leadgen.forms.email_service.send_email import send_email, create_html_template

class FormGroupViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin):
    serializer_class = FormGroupSerializer

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant
        return FormGroup.objects.filter(tenant_id=tenant_id).order_by("name")

    def create(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant

        request.data["tenant_id"] = tenant_id
        return super().create(request, *args, **kwargs)


class FormViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin):
    serializer_class = FormSerializer

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant
        return Form.objects.filter(tenant_id=tenant_id)

    def create(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant
        request.data["tenant_id"] = tenant_id
        return super().create(request, *args, **kwargs)


class FormFormGroupViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin):
    serializer_class = FormFormGroupSerializer

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant
        return FormFormGroup.objects.filter(tenant_id=tenant_id).select_related("form", "form_group")

    def create(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant
        request.data["tenant_id"] = tenant_id
        return super().create(request, *args, **kwargs)


class OptionViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin):
    serializer_class = OptionSerializer

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant
        return Option.objects.filter(tenant_id=tenant_id)

    def create(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant
        request.data["tenant_id"] = tenant_id
        return super().create(request, *args, **kwargs)


class UserResponseViewSet(BaseViewSet, GenericViewSet, ListModelMixin, RetrieveModelMixin, CreateModelMixin, UpdateModelMixin):
    serializer_class = UserResponseSerializer

    def get_queryset(self):
        tenant_id = self.tenant_id
        tenant = self.tenant

        user_id = self.request.query_params.get("user_id")
        
        queryset = UserResponse.objects.filter(tenant_id=tenant_id).select_related("user", "form_group")
        
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        
        return queryset

    def create(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant
        request.data["tenant_id"] = tenant_id

        responses = request.data["responses"]
        recipient = UserProfile.objects.get(id = request.data["user_id"])
        category = Category.objects.get(formgroup=request.data["form_group"])

        content_data = {
            "title": "Thank You for Your Response!",
            "subtitle": "We appreciate you taking the time to fill out our form. Below are the responses you provided:",
            "category_name": category.name,
            "recipient_name": recipient.name,
            "user_responses": responses
        }

        email_body = create_html_template(content_data)

        result = send_email(
            recipient.email,
            f"Thank you for your interest in {category.name}",
            "Thank you for submitting your responses.",
            email_body
        )

        response = super().create(request, *args, **kwargs)
        response.data["email_result"] = result

        return response

    def update(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant
        
        instance = self.get_object()
        
        # Ensure the user response belongs to the correct tenant
        if str(instance.tenant.id) != str(tenant_id):
            return Response(
                {"error": "User response does not belong to this tenant"}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        request.data["tenant_id"] = tenant_id
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)
    
    def destroy(self, request, *args, **kwargs):
        tenant_id = self.tenant_id
        tenant = self.tenant
        
        instance = self.get_object()
        
        # Ensure the user response belongs to the correct tenant
        if str(instance.tenant.id) != str(tenant_id):
            return Response(
                {"error": "User response does not belong to this tenant"}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        instance.delete()
        return Response({"message" : "user response deleted successfully."},status=status.HTTP_204_NO_CONTENT)

class CategoryFormgroupViewSet(ReadOnlyModelViewSet):
    lookup_field = "id"

    def retrieve(self, request, id=None):
        """
        Retrieve the FormGroup details associated with a given Category ID.
        Expands FormGroup to include Forms and Options.
        """
        try:
            tenant_id = self.request.query_params.get("tenant_id")

            if not tenant_id :
                return Response({"error" : "tenant_id is required"}, status = status.HTTP_400_BAD_REQUEST)

            tenant = Tenant.objects.get(id = tenant_id)

            if tenant.status != "active" :
                return Response({"error" : "tenant_id is not active"}, status = status.HTTP_403_FORBIDDEN)

            category = Category.objects.get(id=id)

            if not category.formgroup:
                return Response({"error": "No FormGroup associated with this service"}, status=status.HTTP_404_NOT_FOUND)

            form_group = category.formgroup

            forms = Form.objects.filter(
                id__in=FormFormGroup.objects.filter(form_group=form_group).values_list("form_id", flat=True)
            ).order_by("index")

            response_data = {
                "category_id": category.id,
                "category_name": category.name,
                "form_group": {
                    "id": form_group.id,
                    "wrapped" : form_group.is_wrapped,
                    "name": form_group.name,
                    "forms": [
                        {
                            "id": form.id,
                            "question": form.question,
                            "index" : form.index,
                            "form_type": form.form_type,
                            "options": [
                                {"id": option.id, "text": option.text}
                                for option in Option.objects.filter(form=form)
                            ]
                        }
                        for form in forms
                    ]
                }
            }

            return Response(response_data, status=status.HTTP_200_OK)

        except Category.DoesNotExist:
            return Response({"error": "Category not found"}, status=status.HTTP_404_NOT_FOUND)

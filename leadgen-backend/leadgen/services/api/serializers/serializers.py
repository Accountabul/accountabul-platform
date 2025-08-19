from rest_framework import serializers
from leadgen.services.models import Service, Media, Category, Project
from leadgen.users.api.serializers.serializers import VendorSerializer
from leadgen.users.models import Vendor
from leadgen.forms.api.serializers.serializers import FormGroupSerializer

class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = ['id', 'name', 'formgroup']
        extra_kwargs = {
            'formgroup': {'required': False, 'allow_null': True}
        }

    def create(self, validated_data):
        tenant_id = self.context["request"].query_params.get("tenant_id")
        if not tenant_id:
            raise serializers.ValidationError({"tenant_id": "Tenant ID is required in query parameters."})
        return Category.objects.create(tenant_id=tenant_id, **validated_data)

class ServiceSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    vendor = serializers.PrimaryKeyRelatedField(
    queryset=Vendor.objects.all(), allow_null=True, required=False)
    copied_from = serializers.PrimaryKeyRelatedField(queryset=Service.objects.all(), allow_null=True, required=False)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True)

    class Meta:
        model = Service
        fields = [
            "id", "name", "description","cover_image", "vendor", "category", "category_id", 
            "is_active", "copied_from", "created_at", "updated_at"
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {
            "vendor": {"required": False, "allow_null": True},
            "copied_from": {"required": False, "allow_null": True},
        }

    def create(self, validated_data):
        """Ensure `category` is taken as ID while creating."""
        tenant_id = self.context["request"].query_params.get("tenant_id")

        if not tenant_id:
            raise serializers.ValidationError({"tenant_id": "Tenant ID is required in query parameters."})

        vendor = validated_data.pop("vendor", None)
        copied_from = validated_data.pop("copied_from", None)

        service = Service.objects.create(tenant_id=tenant_id, vendor=vendor, copied_from=copied_from, **validated_data)
        return service

    def to_representation(self, instance):
        """Return full details if fetching a specific service, otherwise return summarized data."""
        request = self.context.get("request")

        if request and request.method == "GET":
            if request.parser_context and "kwargs" in request.parser_context and "pk" in request.parser_context["kwargs"]:
                return super().to_representation(instance)

            return {
                "id": instance.id,
                "name": instance.name,
                "description": instance.description,
                "cover_image": instance.cover_image,
                "category": super().to_representation(instance)["category"]["name"] if super().to_representation(instance)["category"] else None,
                "type": self.serviceType(instance),
            }
        
        return super().to_representation(instance)

    def serviceType(self, instance):
        """Determine service type based on vendor and copied_from fields."""
        if instance.vendor and instance.copied_from:
            return "Copied"
        elif instance.vendor and not instance.copied_from:
            return "Custom"
        else:
            return "Predefined"

class MediaSerializer(serializers.ModelSerializer):
    service_id = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.all(), source="service", allow_null=True, required=False
    )
    project_id = serializers.PrimaryKeyRelatedField(
        queryset=Project.objects.all(), source="project", allow_null=True, required=False
    )

    class Meta:
        model = Media
        fields = ["id", "service_id", "project_id", "media_type", "media_url", "created_at", "updated_at", "tenant_id"]
        read_only_fields = ["id", "created_at", "updated_at"]
    
    def create(self, validated_data):
        tenant_id = self.context["request"].query_params.get("tenant_id")
        if not tenant_id:
            raise serializers.ValidationError({"tenant_id": "Tenant ID is required in query parameters."})
        return Media.objects.create(tenant_id=tenant_id, **validated_data)

    def validate(self, attrs):
        """
        Ensure that either 'service_id' or 'project_id' is provided, but not both.
        """
        service = attrs.get("service")
        project = attrs.get("project")

        if not service and not project:
            raise serializers.ValidationError("Either 'service_id' or 'project_id' must be provided.")
        if service and project:
            raise serializers.ValidationError("A media file can belong to only one: 'service' or 'project', not both.")

        return attrs

class ProjectSerializer(serializers.ModelSerializer):
    vendor_id = serializers.UUIDField(write_only=True)
    vendor = VendorSerializer(read_only=True)
    tenant_id = serializers.CharField(write_only=True)

    class Meta:
        model = Project
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]

    def create(self, validated_data):
        vendor_id = validated_data.pop("vendor_id")

        try:
            vendor = Vendor.objects.get(id=vendor_id)
        except Vendor.DoesNotExist:
            raise serializers.ValidationError({"vendor_id": "Invalid vendor ID"})

        project = Project.objects.create(vendor=vendor, **validated_data)
        return project
from rest_framework import serializers
from leadgen.users.models import UserProfile, Buyer, Vendor


class UserProfileSerializer(serializers.ModelSerializer):
    tenant_id = serializers.UUIDField(required=True)

    class Meta:
        model = UserProfile
        fields = '__all__' 

class BuyerSerializer(serializers.ModelSerializer):
    user_id = serializers.UUIDField(write_only=True)
    user = UserProfileSerializer(read_only=True)
    tenant_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Buyer
        fields = '__all__'
        read_only_fields = ["id", "created_at", "updated_at"]

    def create(self, validated_data):
        tenant_id = validated_data.pop("tenant_id")
        user_id = validated_data.pop("user_id")

        try:
            user = UserProfile.objects.get(id=user_id, tenant_id=tenant_id, isdeleted=False)
        except UserProfile.DoesNotExist:
            raise serializers.ValidationError("User does not exist or has been deleted.")

        buyer = Buyer.objects.create(user=user, tenant_id=tenant_id, **validated_data)
        return buyer


class VendorSerializer(serializers.ModelSerializer):
    user_id = serializers.UUIDField(write_only=True)
    user = UserProfileSerializer(read_only=True)
    tenant_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Vendor
        fields = '__all__'
        read_only_fields = ["id", "created_at", "updated_at"]

    def create(self, validated_data):
        tenant_id = validated_data.pop("tenant_id")
        user_id = validated_data.pop("user_id")

        try:
            user = UserProfile.objects.get(id=user_id, tenant_id=tenant_id, isdeleted=False)
        except UserProfile.DoesNotExist:
            raise serializers.ValidationError("User does not exist or has been deleted.")

        vendor = Vendor.objects.create(user=user, tenant_id=tenant_id, **validated_data)
        return vendor

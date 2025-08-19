from rest_framework import serializers
from leadgen.forms.models import FormGroup, Form, FormFormGroup, Option, UserResponse
from leadgen.users.models import UserProfile, Buyer
from leadgen.users.api.serializers.serializers import UserProfileSerializer, BuyerSerializer

# FormGroup Serializer
class FormGroupSerializer(serializers.ModelSerializer):
    tenant_id = serializers.CharField(write_only=True)

    class Meta:
        model = FormGroup
        fields = ["id", "name", "tenant_id", "is_wrapped"]

    def create(self, validated_data):
        tenant_id = validated_data.pop("tenant_id")
        return FormGroup.objects.create(tenant_id=tenant_id, **validated_data)


# Form Serializer
class FormSerializer(serializers.ModelSerializer):
    tenant_id = serializers.CharField(write_only=True)

    class Meta:
        model = Form
        fields = "__all__"

    def create(self, validated_data):
        tenant_id = validated_data.pop("tenant_id")
        return Form.objects.create(tenant_id=tenant_id, **validated_data)


# FormFormGroup Serializer
class FormFormGroupSerializer(serializers.ModelSerializer):
    form_id = serializers.IntegerField(write_only=True)
    form_group_id = serializers.IntegerField(write_only=True)
    tenant_id = serializers.CharField(write_only=True)
    form = FormSerializer(read_only=True)
    form_group = FormGroupSerializer(read_only=True)

    class Meta:
        model = FormFormGroup
        fields = ["id", "tenant_id", "form_id", "form_group_id", "form", "form_group"]

    def create(self, validated_data):
        tenant_id = validated_data.pop("tenant_id")
        form = Form.objects.get(id=validated_data.pop("form_id"), tenant_id=tenant_id)
        form_group = FormGroup.objects.get(id=validated_data.pop("form_group_id"), tenant_id=tenant_id)
        return FormFormGroup.objects.create(tenant_id=tenant_id, form=form, form_group=form_group)


# Option Serializer
class OptionSerializer(serializers.ModelSerializer):
    tenant_id = serializers.CharField(write_only=True)

    class Meta:
        model = Option
        fields = "__all__"

    def create(self, validated_data):
        tenant_id = validated_data.pop("tenant_id")
        return Option.objects.create(tenant_id=tenant_id, **validated_data)


# UserResponse Serializer
class UserResponseSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    buyer = BuyerSerializer(read_only=True)

    user_id = serializers.CharField(write_only=True)
    buyer_id = serializers.CharField(write_only=True)
    tenant_id = serializers.CharField(write_only=True)

    class Meta:
        model = UserResponse
        fields = ["id", "tenant_id", "form_group", "user", "user_id", "buyer", "buyer_id", "responses"]

    def create(self, validated_data):
        validated_data["user"] = UserProfile.objects.get(id=validated_data.pop("user_id"))
        validated_data["buyer"] = Buyer.objects.get(id=validated_data.pop("buyer_id"))
        return UserResponse.objects.create(**validated_data)
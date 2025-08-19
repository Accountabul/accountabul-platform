from django.core.exceptions import ValidationError

import jwt
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from django.core.validators import validate_email
from rest_framework import status

from leadgen.common.exception.custom_exception import BadRequestException
from leadgen.users.authentication import AuthenticationHandler
from leadgen.users.models import UserProfile, Buyer, Vendor


def get_request_attributes(request):
    user = request.user
    data = request.data
    query_params = request.query_params
    path = request.path
    url = request.build_absolute_uri()
    return user, data, query_params, path, url


def get_decoded_tokens(request):
    if hasattr(request, '_cached_decoded_tokens'):
        return request._cached_decoded_tokens

    access_token = AuthenticationHandler.get_access_token(request)
    # id_token = AuthenticationHandler.get_id_token(request)

    decoded_access_token = jwt.decode(access_token, options={"verify_signature": False})
    # decoded_id_token = jwt.decode(id_token, options={"verify_signature": False})

    request._cached_decoded_tokens = {
        "access": decoded_access_token,
        # "id": decoded_id_token
    }
    return request._cached_decoded_tokens


def get_user_email_from_request(request):
    tokens = get_decoded_tokens(request)
    user_email = tokens.get("access", {}).get("email")
    if not user_email:
        return Response({"error": "Email not found in token."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        validate_email(user_email)
    except ValidationError:
        return Response({"error": "Invalid email syntax."}, status=status.HTTP_400_BAD_REQUEST)

    return user_email


def get_user_sub_from_request(request):
    tokens = get_decoded_tokens(request)
    sub = tokens.get("access", {}).get("sub")
    if not sub:
        raise BadRequestException(detail="sub not found in request")
    return sub

def get_user_from_request(request):
    id_token = AuthenticationHandler.get_id_token(request)
    decoded_id_token = jwt.decode(id_token, options={"verify_signature": False})
    user_sub = decoded_id_token.get("sub")

    if not user_sub:
        return None

    try:
        return UserProfile.objects.get(auth_id=user_sub)
    except UserProfile.DoesNotExist:
        return None

def get_user_by_email(email):
    try:
        return UserProfile.objects.get(email=email)
    except UserProfile.DoesNotExist:
        return None


def get_buyer_from_request(request):
    user_email = get_user_email_from_request(request)

    try:
        user = UserProfile.objects.get(email=user_email)
        buyer = Buyer.objects.get(user=user)
        return buyer
    except UserProfile.DoesNotExist:
        raise NotFound("User not found.")
    except UserProfile.DoesNotExist:
        raise NotFound("Buyer not found.")


def get_vendor_from_request(request):
    user_email = get_user_email_from_request(request)

    try:
        user = UserProfile.objects.get(email=user_email)
        vendor = Vendor.objects.get(user=user)
        return vendor
    except UserProfile.DoesNotExist:
        raise NotFound("User not found.")
    except Vendor.DoesNotExist:
        raise NotFound("Vendor not found.")


def get_acs_user_id_from_request(request) -> dict:

    buyer_id = request.query_params.get("buyer_id")
    vendor_id = request.query_params.get("vendor_id")
    profile_ids = [id for id in [buyer_id, vendor_id] if id]

    if not profile_ids:
        return {
            "is_error": True,
            "message": "Either buyer_id or vendor_id is required"
        }
    if len(profile_ids) > 1:
        return {
            "is_error": True,
            "message": "Only one of buyer_id or vendor_id should be provided"
        }

    try:
        if buyer_id:
            acs_user_id = Buyer.objects.get(id=buyer_id).acs_user_id
        else:
            acs_user_id = Vendor.objects.get(id=vendor_id).acs_user_id

        return {
            "is_error": False,
            "acs_user_id": acs_user_id
        }
    except (Buyer.DoesNotExist, Vendor.DoesNotExist):
        return {
            "is_error": True,
            "message": "Profile not found"
        }



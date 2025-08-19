from rest_framework.exceptions import APIException
from rest_framework import status


class ServiceUnavailable(APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = "service temporarily unavailable, try again later."
    default_code = "service_unavailable"


class AuthenticationException(APIException):
    status_code = status.HTTP_401_UNAUTHORIZED
    default_detail = "authentication failed"
    default_code = "unauthenticated"


class SuspiciousOperationException(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "duplicate record"
    default_code = "duplicate_record"


class ValueErrorException(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "invalid data"
    default_code = "invalid_data"


class ValidationException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "failed validation"
    default_code = "failed_validation"

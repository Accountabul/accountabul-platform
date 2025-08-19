from rest_framework.exceptions import APIException, ValidationError
from rest_framework import status

# Base class for most custom exceptions
class BaseAPIException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = 'An error occurred'
    default_code = 'error'

    def __init__(self, detail=None, code=None, status_code=None):
        if status_code is not None:
            self.status_code = status_code
        super().__init__(detail=detail or self.default_detail, code=code or self.default_code)


# -------------------------
# Authentication & Authorization Errors
# -------------------------

class AuthenticationFailedException(BaseAPIException):
    status_code = status.HTTP_401_UNAUTHORIZED
    default_detail = 'Authentication failed'
    default_code = 'authentication_failed'


class PermissionDeniedException(BaseAPIException):
    status_code = status.HTTP_403_FORBIDDEN
    default_detail = 'You do not have permission to perform this action'
    default_code = 'permission_denied'


# -------------------------
# Not Found Errors
# -------------------------

class NotFoundException(BaseAPIException):
    status_code = status.HTTP_404_NOT_FOUND
    default_detail = 'The requested resource was not found'
    default_code = 'not_found'


class UserNotFoundException(NotFoundException):
    default_detail = 'User not found'
    default_code = 'user_not_found'


# -------------------------
# Conflict Errors
# -------------------------

class ConflictException(BaseAPIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = 'A conflict occurred'
    default_code = 'conflict'


class DuplicateRecordException(ConflictException):
    default_detail = 'A record with these details already exists'
    default_code = 'duplicate_record'


# -------------------------
# Validation Error
# -------------------------

class ValidationException(ValidationError):
    """
    Custom validation exception with support for dynamic status code.
    """
    status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    default_detail = 'Invalid input'
    default_code = 'validation_error'

    def __init__(self, detail=None, code=None, status_code=None):
        self.status_code = status_code if status_code is not None else self.status_code
        super().__init__(detail=detail or self.default_detail, code=code or self.default_code)


# -------------------------
# Bad Request Exception
# -------------------------

class BadRequestException(BaseAPIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = 'Bad request.'
    default_code = 'bad_request'


# -------------------------
# Service Unavailable Error
# -------------------------

class ServiceUnavailableException(BaseAPIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = 'Service temporarily unavailable, please try again later'
    default_code = 'service_unavailable'
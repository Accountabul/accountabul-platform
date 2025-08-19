from rest_framework import status
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework.exceptions import APIException, ValidationError
from typing import Any, Dict, List, Optional, Union

from leadgen.common.exception.custom_exception import BaseAPIException


def custom_exception_handler(exc: Exception, context: dict) -> Optional[Response]:
    """
    Custom exception handler that formats API responses consistently,
    including support for custom exceptions.
    """

    # Call DRF's default exception handler first
    response = exception_handler(exc, context)

    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    message: Optional[str] = None
    error_list: List[str] = []
    data: Union[Dict, List, str] = []

    # --- Handle Custom Exceptions First ---

    if isinstance(exc, BaseAPIException):
        status_code = exc.status_code
        detail = exc.detail if getattr(exc, 'detail', None) else exc.default_detail
        message = str(detail)
        error_list = [message]
        data = detail

    elif isinstance(exc, ValidationError):
        # Handle both DRF's ValidationError and your custom ValidationException
        status_code = getattr(exc, 'status_code', status.HTTP_400_BAD_REQUEST)
        detail = exc.detail

        message = "Invalid input"

        if isinstance(detail, dict):
            error_list = _extract_errors(detail)
            data = detail
        elif isinstance(detail, list):
            error_list = [str(item) for item in detail]
            data = detail
        else:
            error_list = [str(detail)]

    elif isinstance(exc, APIException):
        # Handle standard DRF exceptions like PermissionDenied, NotFound, etc.
        status_code = exc.status_code
        detail = exc.detail

        if isinstance(detail, str):
            message = detail
            error_list = [message]
        elif isinstance(detail, dict):
            message = "An error occurred"
            error_list = _extract_errors(detail)
            data = detail
        elif isinstance(detail, list):
            message = "Validation failed"
            error_list = [str(item) for item in detail]
            data = detail
        else:
            message = "An error occurred"
            error_list = [message]

    else:
        # Unknown or non-API exception
        message = "Internal server error"
        error_list = [str(exc)]
        data = str(exc)

    response_data = {
        "results": [],
        "message": message or "An unexpected error occurred",
        "error": error_list,
        "data": data  # useful for debugging/validation errors
    }

    if response is None:
        response = Response(status=status_code)

    response.data = response_data
    response.status_code = status_code

    return response


def _extract_errors(data: Union[dict, list], parent_key: str = '') -> List[str]:
    """
    Recursively extract error messages from a dictionary or list.

    Args:
        data: The data structure containing error messages
        parent_key: The parent key for nested structures

    Returns:
        List of formatted error messages
    """
    errors = []

    if isinstance(data, dict):
        for key, value in data.items():
            new_key = f"{parent_key}.{key}" if parent_key else key
            if isinstance(value, (list, dict)):
                errors.extend(_extract_errors(value, new_key))
            else:
                errors.append(f"{new_key}: {value}")
    elif isinstance(data, list):
        for index, item in enumerate(data):
            new_key = f"{parent_key}[{index}]"
            if isinstance(item, (dict, list)):
                errors.extend(_extract_errors(item, new_key))
            else:
                errors.append(f"{parent_key}: {item}")

    return errors
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    # Call REST framework's default exception handler first,
    # to get the standard error response.
    response = exception_handler(exc, context)
    
    # Now add the HTTP status code to the response.
    if response is not None:
        status_code = response.status_code
        
        errors = []
        message = response.data.get("detail")
        if not message and response.data:
            message = response.data
        if not message:
            try:
                for field, data in response.data.items():
                    if (
                            (data is not None)
                            and (len(data) > 0)
                            and isinstance(data[0], dict)
                    ):
                        for nested_field, nested_data in data[0].items():
                            errors.append(
                                "{} : {}".format(nested_field, " ".join(nested_data))
                            )
                    else:
                        errors.append("{} : {}".format(field, " ".join(data)))
            except Exception:
                pass
            response.data = {
                "results": [],
                "message": "Validation Error",
                "error": errors,
                "status": status_code,
            }
        else:
            response.data = {
                "results": [],
                "message": message,
                "error": [message],
                "status": status_code,
            }
    
    return response

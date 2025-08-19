from .env import env

import os

SECRET_KEY = env.str("SECRET_KEY")
LEADGEN_CLIENT = env.str("LEADGEN_CLIENT", "dev")

DEBUG = env.bool("DEBUG", default=True)
TEMPLATE_DEBUG = DEBUG

ALLOWED_HOSTS = ["*"]

ROOT_URLCONF = "leadgen.urls"
WSGI_APPLICATION = "leadgen.wsgi.application"
ASGI_APPLICATION = "leadgen.routing.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "HOST": env.str("LEADGEN_DB_HOST"),
        "PORT": env.str("LEADGEN_DB_PORT"),
        "NAME": env.str("LEADGEN_DB_NAME"),
        "USER": env.str("LEADGEN_DB_USER"),
        "PASSWORD": env.str("LEADGEN_DB_PASSWORD"),
        "OPTIONS": {
            "sslmode": "prefer",
        },
    }
}

MIGRATION_MODULES = {
}

# Internationalization
# https://docs.djangoproject.com/en/3.0/topics/i18n/

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_L10N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/3.0/howto/static-files/

STATIC_URL = "/static/"
STATIC_ROOT = "static_files"
MEDIA_ROOT = "media_files"

CORS_ORIGIN_ALLOW_ALL = True

CORS_ALLOW_METHODS = [
    "GET",
    "OPTIONS",
    "PATCH",
    "POST",
    "PUT",
]

CORS_ALLOW_HEADERS = [
    "accept",
    "accept-encoding",
    "authorization",
    "content-type",
    "dnt",
    "origin",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
    "Access-Control-Allow-Origin",
]


# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
    },
}

CSRF_TRUSTED_ORIGINS = ['https://leadgen-backend-b8cscjfbbbftgyh5.canadacentral-01.azurewebsites.net']


# Azure Communication Services configuration
ACS_CONNECTION_STRING = env.str("ACS_CONNECTION_STRING")
ACS_ENDPOINT = env.str("ACS_ENDPOINT")

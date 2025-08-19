"""
URL configuration for leadgen project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, re_path, include
from drf_yasg import openapi
from drf_yasg.generators import OpenAPISchemaGenerator
from drf_yasg.views import get_schema_view
from rest_framework import permissions

from .routers import router
from .views import root_view, seed_data, destroy_data


class BothHttpAndHttpsSchemaGenerator(OpenAPISchemaGenerator):
    
    def get_schema(self, request=None, public=False):
        schema = super().get_schema(request, public)
        schema.schemes = ["http", "https"]
        # schema.basePath = os.path.join('/svec', 'ivms', 'reporting', 'api', 'v1')
        return schema


schema_view = get_schema_view(
    info=openapi.Info(
        title="IVMS API", default_version="v1", description="V1 API for IVMS"
    ),
    public=True,
    generator_class=BothHttpAndHttpsSchemaGenerator,  # Here
    permission_classes=(permissions.AllowAny,),
    authentication_classes=[],
)

urlpatterns = (
        [
            # ---------------
            re_path(
                r"^swagger(?P<format>\.json|\.yaml)$",
                schema_view.without_ui(cache_timeout=0),
                name="schema-json",
            ),
            re_path(
                r"^swagger/$",
                schema_view.with_ui("swagger", cache_timeout=0),
                name="schema-swagger-ui",
            ),
            re_path(
                r"^redoc/$",
                schema_view.with_ui("redoc", cache_timeout=0),
                name="schema-redoc",
            ),
            # ---------------
            path("admin/", admin.site.urls),
            # ---------------
            path("api-auth/", include("rest_framework.urls")),
            # ---------------
            path("api/", include(router.urls)),
            # ---------------
            path("", root_view, name="root"),
            path('api/v1/seed/', seed_data, name='seed_data'),
            path('api/v1/destroy/', destroy_data, name='destroy_data'),
        ]
        + static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
        + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
)

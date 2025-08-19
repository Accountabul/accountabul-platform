from django.contrib import admin
from leadgen.tenant.models import Tenant

@admin.register(Tenant)
class TenantAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "domain")
    readonly_fields = ("id",)

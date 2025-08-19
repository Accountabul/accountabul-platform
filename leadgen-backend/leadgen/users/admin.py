from django.contrib import admin
from leadgen.users.models import *
# Register your models here.

admin.site.register(UserProfile)
admin.site.register(Buyer)
admin.site.register(Vendor)
from rest_framework import routers

router = routers.DefaultRouter()

import leadgen.blogs.api.views as blog_api_views
import leadgen.users.api.views.users as user_api_views
import leadgen.users.api.views.buyers as buyer_api_views
import leadgen.users.api.views.vendors as vendor_api_views
import leadgen.communication.api.views.acs_chat_views as acs_chat_api_views

from leadgen.services.api.views.views import ServiceViewSet, MediaViewSet, CategoryViewSet, ProjectViewSet

from leadgen.forms.api.views.views import (
    FormGroupViewSet,
    FormViewSet, FormFormGroupViewSet, OptionViewSet, UserResponseViewSet, CategoryFormgroupViewSet
)

from leadgen.billing.api.views.invoice_views import InvoiceViewSet

router.register(r"v1/blogs", blog_api_views.BlogViewSet, basename="blogs")

# users routes
router.register(r"v1/users", user_api_views.UserProfileViewSet, basename="users")
router.register(r"v1/buyers", buyer_api_views.BuyerViewSet, basename="buyers")

router.register(r"v1/vendors", vendor_api_views.VendorViewSet, basename="vendors")
router.register(r"v1/vendorportfolio", vendor_api_views.VendorPortfolioViewSet, basename="vendorportfolio")

# services routes
router.register(r"v1/services", ServiceViewSet, basename="services")
router.register(r"v1/media", MediaViewSet, basename="media")
router.register(r"v1/categories", CategoryViewSet, basename="categories")
router.register(r"v1/projects", ProjectViewSet, basename="projects")

# forms routes
router.register(r'v1/form-groups', FormGroupViewSet, basename='form-group')
router.register(r'v1/forms', FormViewSet, basename='form')
router.register(r'v1/form-formgroups', FormFormGroupViewSet, basename='form-formgroup')
router.register(r'v1/options', OptionViewSet, basename='option')
router.register(r'v1/user-responses', UserResponseViewSet, basename='user-response')

# service form group detail route
router.register(r"v1/category-formgroup", CategoryFormgroupViewSet, basename="service-form-group")

# invoice routes
router.register(r"v1/invoices", InvoiceViewSet, basename="invoices")

# communication api
router.register(r"v1/acs-chat", acs_chat_api_views.AcsChatView, basename="acs-chat")
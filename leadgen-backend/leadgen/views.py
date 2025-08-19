from django.http import JsonResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view
import uuid

from .utils.seed_data import SEED_DATA

from leadgen.users.models import *
from leadgen.tenant.models import *
from leadgen.services.models import *
from leadgen.forms.models import *

@api_view(['GET'])
def root_view(request):
    return JsonResponse({"message": "Welcome to LeadGen!"})

@api_view(['GET'])
def destroy_data(request) :
    if request.method != "GET":
        return JsonResponse({"error": "Only GET requests are allowed"}, status=405)
    try:
        Tenant.objects.all().delete()
        return JsonResponse({"message": "Data destroyed successfully!"}, status=200)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@api_view(['GET'])
def seed_data(request):
    if request.method != "GET":
        return JsonResponse({"error": "Only GET requests are allowed"}, status=405)

    created_objects = {
        "tenant": None, "users": [], "buyers": [], "vendors": [],
        "categories": [], "services": [], "forms": [], "form_groups": [], "form_formgroups": [],
        "options": [], "user_responses": []
    }

    try:
        tenant_info = SEED_DATA["tenant"]
        tenant, _ = Tenant.objects.update_or_create(
            domain=tenant_info["domain"],
            defaults=tenant_info
        )
        created_objects["tenant"] = tenant
        tenant_id = str(tenant.id)

        users = []
        buyers = []
        vendors = []
        for index, user_data in enumerate(SEED_DATA["users"]):
            user, _ = UserProfile.objects.update_or_create(
                email=user_data["email"],
                defaults={**user_data, "tenant": tenant}
            )
            users.append(user)
            created_objects["users"].append(user)

            if index % 2 == 0:
                buyer, _ = Buyer.objects.update_or_create(tenant=tenant, user=user)
                buyers.append(buyer)
                created_objects["buyers"].append(buyer)
            else:
                vendor, _ = Vendor.objects.update_or_create(tenant=tenant, user=user)
                vendors.append(vendor)
                created_objects["vendors"].append(vendor)

        form_groups = [FormGroup.objects.update_or_create(tenant=tenant, name=fg_data["name"])[0] for fg_data in SEED_DATA["form_groups"]]
        created_objects["form_groups"] = form_groups

        categories = [Category.objects.update_or_create(tenant=tenant, name=category_data["name"], defaults={"formgroup": form_groups[i % len(form_groups)]})[0] for i, category_data in enumerate(SEED_DATA["categories"])]
        created_objects["categories"] = categories

        services = []
        for service_data in SEED_DATA["services"]:
            vendor = next((v for v in vendors if v.user.name == service_data["vendor"]), None) if service_data["vendor"] else None
            copied_from = next((s for s in services if s.name == service_data["copied_from"]), None) if service_data["copied_from"] else None
            category = next((c for c in categories if c.name == service_data["category"]), None) if service_data["category"] else None

            service, _ = Service.objects.update_or_create(
                tenant=tenant,
                name=service_data["name"],
                defaults={
                    "description": service_data["description"],
                    "is_active": service_data["is_active"],
                    "vendor": vendor,
                    "category": category,
                    "copied_from": copied_from
                }
            )
            services.append(service)
            created_objects["services"].append(service)

        forms = [Form.objects.update_or_create(tenant=tenant, question=form_data["question"], defaults={"form_type": form_data["form_type"]})[0] for form_data in SEED_DATA["forms"]]
        created_objects["forms"] = forms

        form_formgroups = []
        for form_data in SEED_DATA["forms"]:
            form = next((f for f in forms if f.question == form_data["question"]), None)
            form_group = next((fg for fg in form_groups if fg.name == "General Inquiry"), None)
            if form and form_group:
                form_formgroup, _ = FormFormGroup.objects.update_or_create(
                    tenant=tenant, form=form, form_group=form_group
                )
                form_formgroups.append(form_formgroup)
        created_objects["form_formgroups"] = form_formgroups

        options = []

        form_option_map = SEED_DATA["form_option_map"]

        for form in forms:
            if form.question in form_option_map:
                for option_text in form_option_map[form.question]:
                    option, _ = Option.objects.update_or_create(
                        tenant=tenant, form=form, text=option_text
                    )
                    options.append(option)
        created_objects["options"] = options

        user_responses = [UserResponse.objects.update_or_create(tenant=tenant, form_group=form_groups[0], user=buyers[0].user, buyer=buyers[0], defaults={"responses": response_data["responses"]})[0] for response_data in SEED_DATA["user_responses"]]
        created_objects["user_responses"] = user_responses

        return JsonResponse({"message": "Seed data created successfully!", "tenant_id": tenant_id}, status=201)

    except Exception as e:
        Tenant.objects.all().delete()
        return JsonResponse({"error": str(e)}, status=500)


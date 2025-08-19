import uuid
from django.db import models
from leadgen.tenant.models import BaseModel

class UserProfile(BaseModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    name = models.CharField(max_length=100, unique=False)
    email = models.EmailField(max_length=100, unique=True)
    phone_number = models.CharField(max_length=15, unique=False, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    auth_id = models.CharField(max_length=255, unique=True)
    is_active = models.BooleanField(default=True)
    class Meta:
        db_table = 'userprofile'
        verbose_name = 'UserProfile'
        verbose_name_plural = 'UserProfiles'
        ordering = ['created_at']

    def __str__(self):
        return self.name


class Buyer(BaseModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    user = models.OneToOneField(UserProfile, on_delete=models.CASCADE, related_name='buyer')
    acs_user_id = models.CharField(max_length=255, blank=True, null=True, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'buyer'
        verbose_name = 'Buyer'
        verbose_name_plural = 'Buyers'
        ordering = ['created_at']

    def __str__(self):
        return self.user.name


class Vendor(BaseModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    user = models.OneToOneField(UserProfile, on_delete=models.CASCADE, related_name='vendor')
    cover_image = models.URLField(null=True, blank=True)
    profile_image = models.URLField(null=True, blank=True)
    company_name = models.CharField(max_length=255, unique=True, blank=True, null=True)
    company_location = models.CharField(max_length=255, blank=True, null=True)
    company_description = models.TextField(blank=True, null=True)
    company_website = models.URLField(null=True, blank=True)
    team_size = models.PositiveIntegerField(blank=True, null=True)
    rating = models.FloatField(default=0.0)
    acs_user_id = models.CharField(max_length=255, blank=True, null=True, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'vendor'
        verbose_name = 'Vendor'
        verbose_name_plural = 'Vendors'
        ordering = ['created_at']
    
    def __str__(self):
        return self.user.name
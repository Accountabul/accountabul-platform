import uuid
from django.core.exceptions import ValidationError
from django.db import models

class Tenant(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    domain = models.CharField(max_length=100, unique=True)
    communication_emails = models.JSONField(default=list)
    communication_phones = models.JSONField(default=list)
    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    facebook_link = models.URLField(max_length=200, blank=True, null=True)
    instagram_link = models.URLField(max_length=200, blank=True, null=True)
    twitter_link = models.URLField(max_length=200, blank=True, null=True)

    # Status field with choices
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('suspended', 'Suspended'),
    ]

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='active',
    )

    class Meta:
        db_table = 'tenant'
        verbose_name = 'Tenant'
        verbose_name_plural = 'Tenants'
        ordering = ['name']

    def clean(self):
        for email in self.communication_emails:
            if not isinstance(email, str) or '@' not in email:
                raise ValidationError(f"Invalid email: {email}")

    def __str__(self):
        return self.name

    def get_contact_info(self):
        return {
            'emails': self.communication_emails,
            'phones': self.communication_phones,
        }

    def get_social_links(self):
        return {
            'facebook': self.facebook_link,
            'instagram': self.instagram_link,
            'twitter': self.twitter_link,
        }

    def is_active(self):
        return self.status == 'active'


class BaseModel(models.Model) :
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE , blank=True, null=True)
    isdeleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
    
    def __str__(self):
        return str(self.id)
import uuid
from django.db import models
from leadgen.tenant.models import BaseModel
from leadgen.users.models import Vendor, Buyer
from django.core.exceptions import ValidationError

class Category(BaseModel) :
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    name = models.CharField(max_length=100)
    formgroup = models.ForeignKey(
        'forms.FormGroup', 
        on_delete=models.SET_NULL,
        related_name="formgroup",
        null=True,
        blank=True
    )

    class Meta:
        db_table = "category"
        verbose_name = "Category"
        verbose_name_plural = "Categories"
        unique_together = ("name", "formgroup")
        ordering = ["created_at"]

    def __str__(self):
        return self.name

class Service(BaseModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="servicecategory", blank=True, null=True)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, null=True, blank=True, related_name="servicevendor")
    name = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    cover_image = models.URLField(blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    copied_from = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL, related_name="copied")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "service"
        verbose_name = "Service"
        verbose_name_plural = "Services"
        unique_together = ("vendor", "name", "category")
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.name} ({'Predefined' if self.vendor is None else 'Vendor Service'})"


class Project(BaseModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    title = models.CharField(max_length=255)
    is_featured = models.BooleanField(default=False)
    description = models.TextField(blank=True, null=True)
    cover_image = models.URLField(blank=True, null=True)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name="projects")

    class Meta:
        db_table = "project"
        verbose_name = "Project"
        verbose_name_plural = "Projects"
        unique_together = ("vendor", "title")
        ordering = ["created_at"]

    def __str__(self):
        return self.title



class Media(BaseModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    service = models.ForeignKey(
        Service, on_delete=models.CASCADE, related_name="service_media", null=True, blank=True
    )
    project = models.ForeignKey(
        Project, on_delete=models.CASCADE, related_name="project_media", null=True, blank=True
    )
    
    MEDIA_TYPE_CHOICES = [
        ('image', 'image'),
        ('video', 'video'),
        ('document', 'document')
    ]
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPE_CHOICES)
    media_url = models.URLField(max_length=500)

    class Meta:
        db_table = "media"
        verbose_name = "Media"
        verbose_name_plural = "Media"
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.media_type} - {self.media_url}"

    def clean(self):
        """Ensure that either service or project is set, but not both."""
        if not self.service and not self.project:
            raise ValidationError("Either 'service' or 'project' must be set.")
        if self.service and self.project:
            raise ValidationError("A media file can belong to only one: Service or Project.")

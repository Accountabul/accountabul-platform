import uuid
from django.db import models
from leadgen.tenant.models import BaseModel
from leadgen.users.models import UserProfile, Buyer

class FormGroup(BaseModel):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    is_wrapped = models.BooleanField(default=False)

    class Meta:
        db_table = "form_group"

    def __str__(self):
        return self.name

class Form(BaseModel):
    FORM_TYPES = [
        ('text', 'Text'),
        ('radio', 'Radio'),
        ('checkbox', 'Checkbox')
    ]

    id = models.AutoField(primary_key=True)
    index = models.IntegerField(default=0)
    question = models.CharField(max_length=500)
    form_type = models.CharField(max_length=10, choices=FORM_TYPES)

    class Meta:
        db_table = "form"

    def __str__(self):
        return self.question

class FormFormGroup(BaseModel):
    id = models.AutoField(primary_key=True)
    form = models.ForeignKey(Form, on_delete=models.CASCADE, related_name="form_groups")
    form_group = models.ForeignKey(FormGroup, on_delete=models.CASCADE, related_name="form_group_forms")

    class Meta:
        db_table = "form_formgroup"
        unique_together = ("form", "form_group")

class Option(BaseModel):
    id = models.AutoField(primary_key=True)
    form = models.ForeignKey(Form, on_delete=models.CASCADE, related_name="options")
    text = models.CharField(max_length=100)

    class Meta:
        db_table = "option"

    def __str__(self):
        return f"{self.text}"

class UserResponse(BaseModel):
    id = models.AutoField(primary_key=True)
    form_group = models.ForeignKey(FormGroup, on_delete=models.CASCADE, related_name="responses")
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name="user_responses")
    buyer = models.ForeignKey(Buyer, on_delete=models.CASCADE, related_name="buyer_responses", blank=True, null=True)
    responses = models.JSONField()

    class Meta:
        db_table = "user_response"

    def __str__(self):
        return f"Response from {self.user.name}"

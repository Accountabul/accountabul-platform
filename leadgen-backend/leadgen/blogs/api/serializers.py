from rest_framework.serializers import Serializer, IntegerField, CharField, ListField, UUIDField, DateTimeField

class BlogListResSerializer(Serializer):
    id = IntegerField()
    title = CharField()
    subtitle = CharField()
    slug = CharField()
    tags = ListField(child=CharField(), read_only=True)
    tenant_id = UUIDField()


class BlogDetailResSerializer(Serializer):
    id = IntegerField()
    title = CharField()
    subtitle = CharField()
    slug = CharField()
    content = CharField()
    tags = ListField(child=CharField(), read_only=True)
    created_at = DateTimeField(default=None)
    updated_at = DateTimeField(default=None)

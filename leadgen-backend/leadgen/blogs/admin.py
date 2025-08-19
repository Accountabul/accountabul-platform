from django.contrib import admin

from leadgen.blogs.models import Blog, Tag


@admin.register(Blog)
class BlogAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "subtitle",
        "tenant",
    )
    list_filter = ("tenant",)
    list_editable = ("tenant",)


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = (
        "tenant",
        "name",
        "slug",
    )
    list_filter = ("tenant",)
    list_editable = ("tenant",)
    list_display_links = ("name",)

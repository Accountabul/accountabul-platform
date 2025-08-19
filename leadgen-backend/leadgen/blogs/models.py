from django.db import models

from leadgen.common.models import BaseModel

class Tag(BaseModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True, max_length=150)

    class Meta:
        db_table = 'tag'
        verbose_name = 'Tag'
        verbose_name_plural = 'Tags'
        ordering = ['created_at']

    def __str__(self):
        return self.name


class Blog(BaseModel):
    title = models.CharField(max_length=150)
    subtitle = models.CharField(max_length=300)
    content = models.TextField(max_length=10000)
    slug = models.SlugField(unique=True, max_length=150)
    tags = models.ManyToManyField(Tag, related_name='blogs', blank=True)
    priority = models.IntegerField(default=1)

    class Meta:
        db_table = 'blog'
        verbose_name = 'Blog'
        verbose_name_plural = 'Blogs'
        ordering = ['priority']

    def __str__(self):
        return self.title

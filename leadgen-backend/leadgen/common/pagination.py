from rest_framework.pagination import LimitOffsetPagination
from rest_framework.response import Response
from rest_framework.utils.urls import replace_query_param, remove_query_param


class CustomLimitOffsetPagination(LimitOffsetPagination):
    
    def __init__(self):
        self.status_count = None
    
    def paginate_queryset(self, queryset, request, view=None):
        return super().paginate_queryset(queryset, request, view)
    
    def get_paginated_response(self, data):
        response = {
            "results": data,
            "next": self.get_next_link(),
            "previous": self.get_previous_link(),
            "count": self.count,
        }
        return Response(response)
    
    def get_paginated_details(self):
        response = {
            "next": self.get_next_url(),
            "previous": self.get_previous_url(),
            "count": self.count,
        }
        return response
    
    def get_next_url(self):
        if self.offset + self.limit >= self.count:
            return None
        
        url = self.request.url
        url = replace_query_param(url, self.limit_query_param, self.limit)
        
        offset = self.offset + self.limit
        return replace_query_param(url, self.offset_query_param, offset)
    
    def get_previous_url(self):
        if self.offset <= 0:
            return None
        
        url = self.request.url
        url = replace_query_param(url, self.limit_query_param, self.limit)
        
        if self.offset - self.limit <= 0:
            return remove_query_param(url, self.offset_query_param)
        
        offset = self.offset - self.limit
        return replace_query_param(url, self.offset_query_param, offset)

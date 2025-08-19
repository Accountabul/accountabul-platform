from django.db import models

class ChatThread(models.Model):
    name = models.CharField(max_length=255, blank=True, null=True)
    chat_thread_id = models.CharField(max_length=255, unique=True)
    participants = models.JSONField(default=list)  # list of ACS user ids
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ChatThread {self.chat_thread_id} (Participants: {', '.join(self.participants)})"

    class Meta:
        db_table = 'commumincation_chatthread'

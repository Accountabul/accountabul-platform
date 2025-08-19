import jwt
from azure.communication.identity import CommunicationIdentityClient, CommunicationUserIdentifier
from django.conf import settings
from rest_framework.response import Response
from rest_framework.status import HTTP_400_BAD_REQUEST, HTTP_200_OK, HTTP_401_UNAUTHORIZED
from azure.communication.chat import ChatClient, CommunicationTokenCredential, ChatParticipant
from rest_framework.viewsets import GenericViewSet
from rest_framework.decorators import action

from leadgen.common.libs.utils import get_acs_user_id_from_request
from leadgen.communication.models import ChatThread


class AcsChatView(GenericViewSet):
    def get_identity_client(self):
        return CommunicationIdentityClient.from_connection_string(settings.ACS_CONNECTION_STRING)

    def get_chat_client(self, acs_access_key: str) -> ChatClient:
        return ChatClient(
            settings.ACS_ENDPOINT,
            CommunicationTokenCredential(acs_access_key)
        )
    
    @action(detail=False, methods=['GET'])
    def get_acs_token(self, request, *args, **kwargs):
        try:
            acs_user_id = None
            retrieved_acs_data = get_acs_user_id_from_request(request)
            if retrieved_acs_data["is_error"]:
                return Response({"error": retrieved_acs_data["message"]}, status=HTTP_400_BAD_REQUEST)
            else:
                acs_user_id = retrieved_acs_data["acs_user_id"]

            identity_client = self.get_identity_client()

            if acs_user_id:
                acs_user = CommunicationUserIdentifier(acs_user_id)
            else:
                acs_user = identity_client.create_user()

            token_response = identity_client.get_token(acs_user, scopes=["chat"])

            return Response(
                {
                    "acs_user_id": acs_user.properties['id'],
                    "access_token": token_response.token
                },
                status=HTTP_200_OK
            )

        except Exception as e:
            return Response({"error": str(e)}, status=HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['POST'])
    def create_chat_thread(self, request, *args, **kwargs):
        try:
            retrieved_acs_data = get_acs_user_id_from_request(request)
            if retrieved_acs_data["is_error"]:
                return Response({"error": retrieved_acs_data["message"]}, status=HTTP_400_BAD_REQUEST)

            sender_acs_id = retrieved_acs_data["acs_user_id"]
            acs_access_token = request.META.get("HTTP_ACS_ACCESS_TOKEN")
            thread_name = request.data.get("name", "New Chat")
            participant_list = request.data.get("participant_acs_ids", [])

            if not acs_access_token:
                return Response({"error": "ACS_ACCESS_TOKEN is required in headers"}, status=HTTP_400_BAD_REQUEST)

            if not participant_list or not isinstance(participant_list, list):
                return Response({"error": "participant_acs_ids must be an array."}, status=HTTP_400_BAD_REQUEST)

            participants = list(participant_list)
            
            # Add the sender to the list of participants if not already included
            if sender_acs_id not in participants:
                participants.append(sender_acs_id)

            chat_client = self.get_chat_client(acs_access_token)

            acs_participants = []
            for acs_id in participants:
                acs_participants.append(
                    ChatParticipant(
                        identifier=CommunicationUserIdentifier(acs_id)
                    )
                )

            chat_thread_response = chat_client.create_chat_thread(
                topic=thread_name,
                thread_participants=acs_participants
            )

            chat_thread_id = chat_thread_response.chat_thread.id

            thread = ChatThread.objects.create(
                name=thread_name,
                chat_thread_id=chat_thread_id,
                participants=participants
            )

            return Response({"chat_thread_id": chat_thread_id}, status=HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['GET'])
    def get_user_chat_threads(self, request, *args, **kwargs):
        try:
            retrieved_acs_data = get_acs_user_id_from_request(request)
            if retrieved_acs_data["is_error"]:
                return Response({"error": retrieved_acs_data["message"]}, status=HTTP_400_BAD_REQUEST)

            acs_user_id = retrieved_acs_data["acs_user_id"]

            chat_threads = ChatThread.objects.filter(participants__contains=[acs_user_id])

            chat_thread_list = []
            for thread in chat_threads:
                chat_thread_list.append({
                    "chat_thread_id": thread.chat_thread_id,
                    "name": thread.name,
                    "participants": thread.participants,
                    "created_at": thread.created_at,
                })

            return Response({"chat_threads": chat_thread_list}, status=HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['POST'])
    def send_message(self, request):
        try:
            retrieved_acs_data = get_acs_user_id_from_request(request)
            if retrieved_acs_data["is_error"]:
                return Response({"error": retrieved_acs_data["message"]}, status=HTTP_400_BAD_REQUEST)

            sender_acs_id = retrieved_acs_data["acs_user_id"]
            acs_access_token = request.META.get("HTTP_ACS_ACCESS_TOKEN")
            message = request.data.get("message")
            chat_thread_id = request.data.get("chat_thread_id")

            if not acs_access_token:
                return Response({"error": "ACS_ACCESS_TOKEN is required in headers"}, status=HTTP_400_BAD_REQUEST)

            if not message:
                return Response({"error": "Message content is required"}, status=HTTP_400_BAD_REQUEST)

            try:
                chat_thread = ChatThread.objects.get(chat_thread_id=chat_thread_id)
            except ChatThread.DoesNotExist:
                return Response({"error": f"Chat thread with ID {chat_thread_id} not found"}, status=HTTP_400_BAD_REQUEST)

            if sender_acs_id not in chat_thread.participants:
                return Response({"error": "User is not part of the chat thread"}, status=HTTP_400_BAD_REQUEST)

            chat_client = self.get_chat_client(acs_access_token)
            chat_thread_client = chat_client.get_chat_thread_client(chat_thread_id)

            send_message_result = chat_thread_client.send_message(
                content=message,
                sender_display_name=str(sender_acs_id),
                chat_message_type="text"
            )

            return Response({"status": "Message sent", "message_id": send_message_result.id}, status=HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=HTTP_400_BAD_REQUEST)
        
    @action(detail=False, methods=['GET'])
    def get_messages(self, request, *args, **kwargs):
        try:
            chat_thread_id = request.query_params.get("chat_thread_id")
            acs_access_token = request.META.get("HTTP_ACS_ACCESS_TOKEN")

            if not chat_thread_id:
                return Response({"error": "chat_thread_id is required"}, status=HTTP_400_BAD_REQUEST)

            chat_client = self.get_chat_client(acs_access_token)
            chat_thread_client = chat_client.get_chat_thread_client(chat_thread_id)

            messages = chat_thread_client.list_messages()
            message_list = []
            for msg in messages:
                # Skip messages with no content
                if not (msg.content and hasattr(msg.content, 'message') and msg.content.message):
                    continue
                    
                message_data = {
                    "id": msg.id,
                    "content": msg.content.message,
                    "sender_acs_id": msg.sender_display_name if hasattr(msg, 'sender_display_name') else None
                }
                message_list.append(message_data)

            return Response({"messages": message_list}, status=HTTP_200_OK)
        
        except Exception as e:
            return Response({"error": str(e)}, status=HTTP_400_BAD_REQUEST)

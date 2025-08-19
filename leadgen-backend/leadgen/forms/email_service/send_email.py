from azure.communication.email import EmailClient
from dotenv import load_dotenv
import os
load_dotenv()

def create_html_template(content_data):
    """Generate HTML email content from template"""
    responses_html = ""
    for question, answer in content_data['user_responses'].items():
        if answer is None:
            answer = "N/A"
            
        # Trim whitespace from question and answer
        question = question.lstrip("_").replace("_", " ").capitalize()
        
        if isinstance(answer, list):
          answer = ", ".join(str(item) for item in answer)
        else :
          answer = str(answer).strip()

        responses_html += f"""
        <tr>
          <td><b>{question}</b></td>
          <td>{answer}</td>
        </tr>"""

    return f"""
    <html>
      <head>
        <title>{content_data['title']}</title>
        <style>
          body {{
            font-family: Arial, sans-serif;
            line-height: 1.6;
            background-color: #f4f4f4;
            padding: 20px;
          }}
          .container {{
            max-width: 600px;
            margin: auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
          }}
          h2 {{
            color: #333;
            text-align: center;
          }}
          p {{
            font-size: 16px;
            color: #555;
          }}
          table {{
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }}
          th, td {{
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #ddd;
          }}
          th {{
            background-color: #f8f8f8;
          }}
        </style>
      </head>
      <body>
        <div class="container">
          <h2>{content_data['title']}</h2>
          <p>Dear {content_data['recipient_name']},</p>
          <p>{content_data['subtitle']}</p>

          <table>
            <tr>
              <th>Question</th>
              <th>Response</th>
            </tr>
            {responses_html}
          </table>

          <p>
            If you have any further questions about {content_data['category_name']}, 
            feel free to reach out to us.
          </p>
          <p>Best Regards,</p>
          <p><b>Leadgen Solutions</b></p>
        </div>
      </body>
    </html>
    """

def send_email(recipient_email, subject, plain_text, html_content=None):
    """Send email using Azure Communication Services"""
    try:
        connection_string = os.getenv("AZURE_COMMUNICATION_SERVICE_CONNECTION_STRING")
        client = EmailClient.from_connection_string(connection_string)

        message = {
            "senderAddress": os.getenv("AZURE_SENDER_EMAIL_ADDRESS"),
            "recipients": {
                "to": [{"address": recipient_email}]
            },
            "content": {
                "subject": subject,
                "plainText": plain_text,
            }
        }

        if html_content:
            message["content"]["html"] = html_content

        poller = client.begin_send(message)
        result = poller.result()
        return {"success": True, "message_id": result}

    except Exception as ex:
        return {"success": False, "error": str(ex)}

# Update example usage:
# content_data = {
#     "title": "Thank You for Your Response!",
#     "subtitle": "We appreciate you taking the time to fill out our form. Below are the responses you provided:",
#     "category_name": "Web Development",
#     "recipient_name": "John Doe",
#     "user_responses": {
#         "You mainly use our service for": "Business",
#         "How did you discover us?": "Online Advertising",
#         "How often do you use our service?": "Once a Week",
#         "How would you rate your experience?": "Good",
#         "How long have you been using our service?": "1 month or more"
#     }
# }

# html_content = create_html_template(content_data)

# result = send_email(
#     "adityamadwal@gmail.com",
#     f"Thank you for your interest in this service",
#     "Thank you for submitting your responses.",
#     html_content
# )
# print(result)

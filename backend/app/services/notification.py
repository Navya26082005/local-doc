import os
import smtplib
from email.mime.text import MIMEText
from flask import current_app
from app import db
from app.models import Notification

class NotificationService:
    @staticmethod
    def send_in_app(user_id, title, message):
        """
        Creates an in-app database notification.
        """
        try:
            notif = Notification(user_id=user_id, title=title, message=message)
            db.session.add(notif)
            db.session.commit()
            return notif
        except Exception as e:
            db.session.rollback()
            current_app.logger.error(f"Failed to save in-app notification: {e}")
            return None

    @staticmethod
    def send_sms(phone_number, message):
        """
        Sends an SMS notification. Fallback to logging if Twilio is not configured.
        """
        sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        token = current_app.config.get('TWILIO_AUTH_TOKEN')
        sender = current_app.config.get('TWILIO_PHONE_NUMBER')
        
        if sid and token and sender:
            try:
                from twilio.rest import Client
                client = Client(sid, token)
                client.messages.create(
                    body=message,
                    from_=sender,
                    to=phone_number
                )
                current_app.logger.info(f"SMS sent successfully to {phone_number}")
                return True
            except Exception as e:
                current_app.logger.error(f"Twilio SMS delivery failed: {e}")
                return False
        else:
            # Development Mode print
            print(f"\n[MOCK SMS] To: {phone_number}\nMessage: {message}\n")
            return True

    @staticmethod
    def send_whatsapp(phone_number, message):
        """
        Sends a WhatsApp notification using Meta's WhatsApp Business Cloud API.
        """
        token = current_app.config.get('WHATSAPP_TOKEN')
        phone_id = current_app.config.get('WHATSAPP_PHONE_NUMBER_ID')
        
        if token and phone_id:
            try:
                import requests
                url = f"https://graph.facebook.com/v17.0/{phone_id}/messages"
                headers = {
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json"
                }
                # Clean phone number (needs country code, remove symbols)
                cleaned_phone = "".join(filter(str.isdigit, phone_number))
                
                payload = {
                    "messaging_product": "whatsapp",
                    "to": cleaned_phone,
                    "type": "text",
                    "text": {
                        "body": message
                    }
                }
                
                response = requests.post(url, headers=headers, json=payload)
                if response.status_code in [200, 201]:
                    current_app.logger.info(f"WhatsApp sent successfully to {phone_number}")
                    return True
                else:
                    current_app.logger.error(f"WhatsApp API error: {response.text}")
                    return False
            except Exception as e:
                current_app.logger.error(f"WhatsApp service failure: {e}")
                return False
        else:
            # Development Mode print
            print(f"\n[MOCK WHATSAPP] To: {phone_number}\nMessage: {message}\n")
            return True

    @classmethod
    def dispatch_all(cls, user, title, message):
        """
        Main dispatching coordinator. Sends in-app notice, and attempts WhatsApp and SMS alerts.
        """
        # Save in-app alert first
        cls.send_in_app(user.id, title, message)
        
        # Dispatch SMS and WhatsApp
        if user.phone:
            cls.send_sms(user.phone, message)
            cls.send_whatsapp(user.phone, message)

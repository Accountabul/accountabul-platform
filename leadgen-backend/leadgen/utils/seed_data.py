import uuid

SEED_DATA = {
    "tenant": {
        "name": "LeadGen Solutions",
        "domain": "leadgensolutions.com",
        "communication_emails": ["support@leadgensolutions.com"],
        "communication_phones": ["+91-9876543210"],
        "facebook_link": "https://facebook.com/leadgensolutions",
        "instagram_link": "https://instagram.com/leadgensolutions",
        "twitter_link": "https://twitter.com/leadgensolutions",
        "status": "active"
    },

    "users": [
        {"name": "John Doe", "email": "johndoe@example.com", "phone_number": "+91-9876543210", "auth_id": str(uuid.uuid4())},
        {"name": "Jane Vendor", "email": "janevendor@example.com", "phone_number": "+91-8765432109", "auth_id": str(uuid.uuid4())},
        {"name": "Alice Buyer", "email": "alicebuyer@example.com", "phone_number": "+91-9988776655", "auth_id": str(uuid.uuid4())},
        {"name": "Bob Vendor", "email": "bobvendor@example.com", "phone_number": "+91-8877665544", "auth_id": str(uuid.uuid4())},
        {"name": "Charlie Buyer", "email": "charliebuyer@example.com", "phone_number": "+91-7766554433", "auth_id": str(uuid.uuid4())},
        {"name": "David Vendor", "email": "davidvendor@example.com", "phone_number": "+91-6655443322", "auth_id": str(uuid.uuid4())}
    ],

    "form_groups": [
        {"name": "General Inquiry"},
        {"name": "Product Feedback"}
    ],

    "categories": [
        {"name": "Web Development"},
        {"name": "Marketing"}
    ],

    "services": [
        {"name": "Website Design", "description": "Professional web design service", "is_active": True, "vendor": None, "category": None, "copied_from": None},
        {"name": "SEO Consultation", "description": "Expert SEO consultation service", "is_active": True, "vendor": "Jane Vendor", "category": "Marketing", "copied_from": None},
        {"name": "Mobile App Development", "description": "Custom mobile application development", "is_active": True, "vendor": "Bob Vendor", "category": "Web Development", "copied_from": "Website Design"}
    ],

    "forms": [
        {"question": "Which services do you need?", "form_type": "checkbox"},
        {"question": "Rate our service quality", "form_type": "radio"},
        {"question": "What is your primary business goal?", "form_type": "text"},
        {"question": "Would you recommend our service?", "form_type": "radio"}
    ],

    "options": [
        {"text": "Website Development"},
        {"text": "SEO Optimization"},
        {"text": "Mobile App Development"},
        {"text": "1 Star"}, {"text": "2 Stars"}, {"text": "3 Stars"}, {"text": "4 Stars"}, {"text": "5 Stars"},
        {"text": "Highly Satisfied"}, {"text": "Satisfied"}, {"text": "Neutral"}, {"text": "Dissatisfied"},
        {"text": "Would Recommend"}, {"text": "Would Improve"}
    ],

    "user_responses": [
        {"responses": {"Which services did you like?": ["Website Development"], "Rate our service quality": "4 Stars"}}
    ],

    "form_option_map" : {
            "Which services do you need?": ["Website Development", "SEO Optimization", "Mobile App Development"],
            "Rate our service quality": ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"],
            "Would you recommend our service?" : ["Would Recommend", "Would Not Recommend"]
        }
}

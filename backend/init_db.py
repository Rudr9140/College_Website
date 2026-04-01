import asyncio
from database import supabase

def format_email(user_id: str) -> str:
    return f"{user_id.lower()}@college.local"

def init_db():
    print("Initializing Database...")
    admin_id = "Rudresh008"
    admin_email = format_email(admin_id)
    admin_password = "#rudubey@008"
    admin_name = "Rudresh Dubey"

    try:
        res = supabase.auth.admin.create_user({
            "email": admin_email,
            "password": admin_password,
            "email_confirm": True,
            "user_metadata": {
                "role": "admin",
                "full_name": admin_name,
                "user_id": admin_id
            }
        })
        print(f"Admin {admin_id} created successfully!")
    except Exception as e:
        print(f"Failed to create admin or already exists: {e}")

if __name__ == "__main__":
    init_db()

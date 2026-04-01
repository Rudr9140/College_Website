from fastapi import APIRouter, HTTPException, Depends
from models import LoginRequest
from database import supabase

router = APIRouter()

def format_email(user_id: str) -> str:
    return f"{user_id.lower()}@college.local"

@router.post("/login")
def login(req: LoginRequest):
    email = format_email(req.user_id)
    try:
        res = supabase.auth.sign_in_with_password({
            "email": email,
            "password": req.password
        })
        user = res.user
        session = res.session
        return {
            "token": session.access_token,
            "user": {
                "id": user.id,
                "user_id": req.user_id,
                "email": user.email,
                "role": user.user_metadata.get("role", "student"),
                "full_name": user.user_metadata.get("full_name", "")
            }
        }
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid UserID or Password")

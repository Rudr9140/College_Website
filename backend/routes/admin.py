from fastapi import APIRouter, HTTPException, Header, Depends
from models import CreateUserRequest
from database import supabase

router = APIRouter()

def format_email(user_id: str) -> str:
    return f"{user_id.lower()}@college.local"

def verify_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization header")
    token = authorization.split(" ")[1]
    
    try:
        user_res = supabase.auth.get_user(token)
        user = user_res.user
        role = user.user_metadata.get("role", "student")
        if role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        return user
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")

@router.post("/users")
def create_user(req: CreateUserRequest, current_user = Depends(verify_admin)):
    email = format_email(req.user_id)
    if req.role not in ["admin", "student"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    try:
        res = supabase.auth.admin.create_user({
            "email": email,
            "password": req.password,
            "email_confirm": True,
            "user_metadata": {
                "role": req.role,
                "full_name": req.full_name,
                "user_id": req.user_id
            }
        })
        return {"message": "User created successfully", "user_id": req.user_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error creating user: {str(e)}")

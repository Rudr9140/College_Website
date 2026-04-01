from pydantic import BaseModel

class LoginRequest(BaseModel):
    user_id: str
    password: str

class CreateUserRequest(BaseModel):
    user_id: str
    password: str
    full_name: str
    role: str # "admin" or "student"

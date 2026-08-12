from fastapi import APIRouter, HTTPException, Header
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from db.database import db
import requests
import os
import jwt
import datetime

router = APIRouter()
users_col = db["users"]

GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
SECRET_KEY = os.getenv("SECRET_KEY", "autoheal_secret_key_2024")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

class EmailLogin(BaseModel):
    email: str
    password: str


def create_jwt(subject: str) -> str:
    return jwt.encode({
        "sub": subject,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, SECRET_KEY, algorithm="HS256")


def verify_jwt(token: str) -> str:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def get_current_user(authorization: str = Header(None, alias="Authorization")):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authentication token")
    token = authorization.split(" ", 1)[1]
    github_username = verify_jwt(token)
    user = users_col.find_one({"github_username": github_username}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return user


@router.post("/auth/login")
def login(req: EmailLogin):
    user = users_col.find_one({"email": req.email}, {"_id": 0})
    if not user:
        users_col.insert_one({
            "email": req.email,
            "password": req.password,
            "github_connected": False,
            "github_username": None,
            "github_token": None,
            "repos": []
        })
        user = {"email": req.email, "github_connected": False}
    token = create_jwt(req.email)
    return {"token": token, "email": req.email, "github_connected": user.get("github_connected", False)}

@router.get("/auth/google")
def google_login(email: str = ""):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=500, detail="Google OAuth not configured")
    state = email
    url = f"https://accounts.google.com/o/oauth2/v2/auth?client_id={GOOGLE_CLIENT_ID}&response_type=code&scope=openid%20email%20profile&redirect_uri=http://localhost:8000/auth/google/callback&state={state}"
    return RedirectResponse(url)

@router.get("/auth/google/callback")
def google_callback(code: str, state: str = ""):
    # Exchange code for token
    resp = requests.post(
        "https://oauth2.googleapis.com/token",
        data={
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": "http://localhost:8000/auth/google/callback"
        },
        headers={"Accept": "application/json"}
    )
    data = resp.json()
    google_token = data.get("access_token")
    if not google_token:
        return RedirectResponse(f"{FRONTEND_URL}?google_error=true")

    # Get Google user info
    user_resp = requests.get(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        headers={"Authorization": f"Bearer {google_token}"}
    )
    google_user = user_resp.json()
    email = google_user.get("email")
    name = google_user.get("name")

    # Update user in DB (no GitHub connection here)
    users_col.update_one(
        {"email": email},
        {"$set": {
            "name": name,
            "google_connected": True,
            "github_connected": False,  # Reset GitHub connection
            "github_username": None,
            "github_token": None,
            "repos": []
        }},
        upsert=True
    )

    # Create JWT token
    token = jwt.encode({
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, SECRET_KEY, algorithm="HS256")

    return RedirectResponse(f"http://localhost:5173?token={token}&email={email}&google_connected=true")

@router.get("/auth/github/login")
def github_login():
    if not GITHUB_CLIENT_ID:
        raise HTTPException(status_code=500, detail="GitHub OAuth not configured")
    url = (
        f"https://github.com/login/oauth/authorize?client_id={GITHUB_CLIENT_ID}"
        f"&scope=repo%20read:user%20user:email&redirect_uri=http://localhost:8000/auth/github/callback"
    )
    return RedirectResponse(url)


@router.get("/auth/github")
def github_login_alias():
    return github_login()

@router.get("/auth/github/callback")
def github_callback(code: str):
    resp = requests.post(
        "https://github.com/login/oauth/access_token",
        headers={"Accept": "application/json"},
        data={
            "client_id": GITHUB_CLIENT_ID,
            "client_secret": GITHUB_CLIENT_SECRET,
            "code": code,
            "redirect_uri": "http://localhost:8000/auth/github/callback"
        }
    )
    data = resp.json()
    github_token = data.get("access_token")
    if not github_token:
        return RedirectResponse(f"{FRONTEND_URL}?github_error=true")

    user_resp = requests.get(
        "https://api.github.com/user",
        headers={"Authorization": f"token {github_token}"}
    )
    github_user = user_resp.json()
    github_username = github_user.get("login")
    email = github_user.get("email") or github_username

    repos_resp = requests.get(
        "https://api.github.com/user/repos?per_page=100&sort=updated",
        headers={"Authorization": f"token {github_token}"}
    )
    repos_data = repos_resp.json()
    repos = [
        {
            "name": r.get("full_name"),
            "html_url": r.get("html_url"),
            "language": r.get("language"),
            "private": r.get("private"),
            "updated_at": r.get("updated_at")
        }
        for r in repos_data if isinstance(r, dict)
    ]

    users_col.update_one(
        {"github_username": github_username},
        {"$set": {
            "github_connected": True,
            "github_username": github_username,
            "github_token": github_token,
            "avatar": github_user.get("avatar_url"),
            "repos": repos,
            "email": email,
            "name": github_user.get("name")
        }},
        upsert=True
    )

    token = create_jwt(github_username)
    return RedirectResponse(f"{FRONTEND_URL}/dashboard?token={token}")

@router.get("/user/profile")
def get_profile(authorization: str = Header(None, alias="Authorization")):
    current_user = get_current_user(authorization)
    return {
        "username": current_user.get("github_username"),
        "avatar": current_user.get("avatar"),
        "email": current_user.get("email"),
        "github_connected": current_user.get("github_connected", False)
    }


@router.get("/repos")
def get_repos(authorization: str = Header(None, alias="Authorization")):
    current_user = get_current_user(authorization)
    return {"repos": current_user.get("repos", [])}





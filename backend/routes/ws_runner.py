from fastapi import APIRouter, WebSocket, HTTPException
from backend.db.database import db
from backend.routes.pipelines import SAMPLE_LOGS, pipelines_col
import os
import jwt
import uuid
import asyncio
import datetime

router = APIRouter()
users_col = db["users"]
SECRET_KEY = os.getenv("SECRET_KEY", "autoheal_secret_key_2024")


def verify_jwt(token: str) -> str:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


async def authenticate_websocket(websocket: WebSocket):
    token = websocket.query_params.get("token")
    if not token:
        await websocket.send_json({"type": "error", "message": "Missing token"})
        await websocket.close(code=4001)
        return None
    try:
        github_username = verify_jwt(token)
    except HTTPException:
        await websocket.send_json({"type": "error", "message": "Invalid token"})
        await websocket.close(code=4002)
        return None
    user = users_col.find_one({"github_username": github_username}, {"_id": 0})
    if not user:
        await websocket.send_json({"type": "error", "message": "Unauthorized"})
        await websocket.close(code=4003)
        return None
    return user


@router.websocket("/ws/run-pipeline")
async def run_pipeline_ws(websocket: WebSocket):
    await websocket.accept()
    user = await authenticate_websocket(websocket)
    if not user:
        return

    try:
        payload = await websocket.receive_text()
        data = json.loads(payload)
    except Exception:
        await websocket.send_json({"type": "error", "message": "Invalid payload"})
        await websocket.close(code=4004)
        return

    repo = data.get("repo")
    branch = data.get("branch", "main")
    simulate_failure = data.get("simulate_failure", "none")
    pipeline_id = str(uuid.uuid4())[:8]
    status = "success" if simulate_failure == "none" else "failure"
    logs = SAMPLE_LOGS.get(simulate_failure, SAMPLE_LOGS["dep_error"])

    pipeline = {
        "pipeline_id": pipeline_id,
        "repo": repo,
        "branch": branch,
        "status": "running",
        "timestamp": datetime.datetime.utcnow(),
        "healed": False,
        "logs": ""
    }
    pipelines_col.insert_one(pipeline)

    await websocket.send_json({"type": "status", "status": "started", "pipeline_id": pipeline_id})

    for line in logs.split("\n"):
        await asyncio.sleep(0.7)
        await websocket.send_json({"type": "log", "text": f"{line}\n"})

    pipelines_col.update_one(
        {"pipeline_id": pipeline_id},
        {"$set": {"status": status, "logs": logs}}
    )

    await websocket.send_json({"type": "status", "status": "complete", "pipeline_id": pipeline_id, "final_status": status})
    await websocket.close()

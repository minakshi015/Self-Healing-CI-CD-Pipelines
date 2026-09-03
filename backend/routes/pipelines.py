from fastapi import APIRouter
from pydantic import BaseModel
from backend.db.database import db
from datetime import datetime
import uuid

router = APIRouter()
pipelines_col = db["pipelines"]

SAMPLE_LOGS = {
    "success": "All tests passed.\nBuild completed successfully.\nDeployment done.",
    "dep_error": "ERROR: Could not find a version that satisfies the requirement numpy==99.0\nModuleNotFoundError: No module named 'pandas'\npip install failed",
    "test_error": "FAILED tests/test_auth.py::test_login - AssertionError: Expected 200, got 401\nFAILED tests/test_api.py::test_create_user\n2 failed, 8 passed",
    "syntax_error": "SyntaxError: invalid syntax\nFile 'app/main.py', line 42\n    def calculate(::\nIndentationError: unexpected indent",
    "network_error": "ERROR: Failed to connect to registry.npmjs.org\nERROR: connect ETIMEDOUT 104.20.22.46:443\nnpm ERR! network request failed",
    "auth_error": "ERROR: unauthorized: authentication required\nError: denied: requested access to the resource is denied\nGit clone failed: Authentication failed"
}

class RunPipelineRequest(BaseModel):
    repo: str
    branch: str = "main"
    simulate_failure: str = "none"

def create_pipeline_run(repo: str, branch: str, simulate_failure: str = "none", healed: bool = False):
    logs = SAMPLE_LOGS[simulate_failure] if simulate_failure in SAMPLE_LOGS else SAMPLE_LOGS["dep_error"]
    status = "success" if simulate_failure == "none" else "failure"
    pipeline = {
        "pipeline_id": str(uuid.uuid4())[:8],
        "repo": repo,
        "branch": branch,
        "status": status,
        "timestamp": datetime.utcnow(),
        "healed": healed,
        "logs": logs
    }
    pipelines_col.insert_one(pipeline)
    return pipeline


@router.get("/pipelines")
def get_pipelines():
    docs = list(pipelines_col.find({}, {"_id": 0}).sort("timestamp", -1).limit(50))
    return docs


@router.post("/run-pipeline")
def run_pipeline(req: RunPipelineRequest):
    return create_pipeline_run(req.repo, req.branch, req.simulate_failure)


@router.get("/pipelines/predictions")
def get_predictions():
    """Get predictions for pipeline failures"""
    predictions_col = db["predictions"]
    docs = list(predictions_col.find({}, {"_id": 0}).sort("timestamp", -1).limit(50))
    return docs if docs else {"predictions": [], "total": 0}


@router.get("/pipelines/healing")
def get_healing():
    """Get healing actions taken"""
    healing_col = db["healing_actions"]
    docs = list(healing_col.find({}, {"_id": 0}).sort("timestamp", -1).limit(50))
    return docs if docs else {"actions": [], "total": 0}


@router.get("/pipelines/stats")
def get_stats():
    """Get pipeline statistics"""
    total = pipelines_col.count_documents({})
    successful = pipelines_col.count_documents({"status": "success"})
    failed = pipelines_col.count_documents({"status": "failure"})
    healed = pipelines_col.count_documents({"healed": True})
    
    return {
        "total_pipelines": total,
        "successful": successful,
        "failed": failed,
        "healed": healed,
        "success_rate": (successful / total * 100) if total > 0 else 0,
        "heal_rate": (healed / failed * 100) if failed > 0 else 0
    }


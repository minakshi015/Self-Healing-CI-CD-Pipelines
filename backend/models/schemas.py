from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class PipelineRun(BaseModel):
    repo: str
    branch: str
    commit_sha: str
    status: str          # success | failure | pending
    duration_seconds: int
    failed_step: Optional[str] = None
    error_message: Optional[str] = None
    timestamp: datetime = datetime.utcnow()

class Prediction(BaseModel):
    repo: str
    commit_sha: str
    failure_probability: float
    predicted_cause: str     # flaky_test | dep_conflict | env_mismatch | unknown
    confidence: float
    recommended_action: str
    timestamp: datetime = datetime.utcnow()

class HealingAction(BaseModel):
    repo: str
    commit_sha: str
    action_type: str         # retry | fix_deps | rollback | notify
    status: str              # triggered | success | failed
    detail: str
    timestamp: datetime = datetime.utcnow()
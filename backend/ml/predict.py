import joblib
import os
import numpy as np

FEATURES = ["flaky_score", "dep_age_days", "env_changes", "prev_failures", "duration_seconds", "files_changed"]
MODEL_PATH = "ml/failure_model.pkl"
CAUSE_MODEL_PATH = "ml/cause_model.pkl"

HEALING_MAP = {
    "flaky_test": "Retry the failed job 2 more times with delay",
    "dep_conflict": "Update conflicting dependencies to latest compatible versions",
    "env_mismatch": "Rebuild Docker environment and retry",
    "unknown": "Notify developer and log for review"
}

def predict_failure(run: dict) -> dict:
    if not os.path.exists(MODEL_PATH):
        return {
            "failure_probability": 0.5,
            "predicted_cause": "unknown",
            "confidence": 0.5,
            "recommended_action": "Model not trained yet. Run ml/model.py first."
        }
    model = joblib.load(MODEL_PATH)
    cause_model = joblib.load(CAUSE_MODEL_PATH)
    X = [[
        run.get("flaky_score", 0.3),
        run.get("dep_age_days", 30),
        run.get("env_changes", 0),
        run.get("prev_failures", 0),
        run.get("duration_seconds", 120),
        run.get("files_changed", 5),
    ]]
    prob = model.predict_proba(X)[0][1]
    cause = cause_model.predict(X)[0] if prob > 0.5 else "none"
    confidence = round(float(np.max(model.predict_proba(X))), 3)
    return {
        "failure_probability": round(float(prob), 3),
        "predicted_cause": cause,
        "confidence": confidence,
        "recommended_action": HEALING_MAP.get(cause, "Monitor and investigate")
    }
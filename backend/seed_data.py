from backend.db.database import pipelines_col, predictions_col, healing_col
from datetime import datetime
import random

statuses = ["success", "failure", "success", "success", "failure", "success"]
branches = ["main", "feature/auth", "develop", "hotfix/db", "release/v2", "main"]
causes = ["flaky_test", "dep_conflict", "env_mismatch", "none", "flaky_test", "none"]

for i in range(6):
    sha = f"abc{i}def"
    pipelines_col.insert_one({
        "repo": "minakshi/myapp",
        "branch": branches[i],
        "commit_sha": sha,
        "status": statuses[i],
        "duration_seconds": random.randint(60, 300),
        "timestamp": datetime.utcnow()
    })
    predictions_col.insert_one({
        "repo": "minakshi/myapp",
        "commit_sha": sha,
        "failure_probability": round(random.uniform(0.1, 0.9), 2),
        "predicted_cause": causes[i],
        "confidence": round(random.uniform(0.7, 0.97), 2),
        "recommended_action": "Retry failed jobs",
        "timestamp": datetime.utcnow()
    })
    if statuses[i] == "failure":
        healing_col.insert_one({
            "repo": "minakshi/myapp",
            "commit_sha": sha,
            "action_type": "retry",
            "status": "success",
            "detail": "Auto-healed successfully",
            "timestamp": datetime.utcnow()
        })

print("Seeded successfully!")
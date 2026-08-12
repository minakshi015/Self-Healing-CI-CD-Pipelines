import pandas as pd
import numpy as np
import random

def generate_training_data(n=1000):
    data = []
    for _ in range(n):
        flaky = random.random()
        dep_age = random.randint(0, 365)
        env_changes = random.randint(0, 5)
        prev_failures = random.randint(0, 10)
        duration = random.randint(30, 600)
        files_changed = random.randint(1, 50)

        # Simulate failure logic
        failure_score = (
            flaky * 0.3 +
            (dep_age / 365) * 0.25 +
            (env_changes / 5) * 0.2 +
            (prev_failures / 10) * 0.25
        )
        failed = int(failure_score > 0.5)

        if failed:
            if flaky > 0.7:
                cause = "flaky_test"
            elif dep_age > 200:
                cause = "dep_conflict"
            elif env_changes > 3:
                cause = "env_mismatch"
            else:
                cause = "unknown"
        else:
            cause = "none"

        data.append({
            "flaky_score": round(flaky, 3),
            "dep_age_days": dep_age,
            "env_changes": env_changes,
            "prev_failures": prev_failures,
            "duration_seconds": duration,
            "files_changed": files_changed,
            "failed": failed,
            "cause": cause
        })

    return pd.DataFrame(data)

if __name__ == "__main__":
    df = generate_training_data()
    df.to_csv("ml/training_data.csv", index=False)
    print(f"Generated {len(df)} training samples")
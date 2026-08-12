import pandas as pd
import joblib
import os
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

FEATURES = ["flaky_score", "dep_age_days", "env_changes", "prev_failures", "duration_seconds", "files_changed"]
MODEL_PATH = "ml/failure_model.pkl"
CAUSE_MODEL_PATH = "ml/cause_model.pkl"

def train():
    df = pd.read_csv("ml/training_data.csv")

    X = df[FEATURES]
    y_fail = df["failed"]
    y_cause = df["cause"]

    X_train, X_test, y_train, y_test = train_test_split(X, y_fail, test_size=0.2, random_state=42)

    # Failure prediction model
    clf = GradientBoostingClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)
    print("Failure model:")
    print(classification_report(y_test, clf.predict(X_test)))
    joblib.dump(clf, MODEL_PATH)

    # Root cause model (only on failures)
    failed_df = df[df["failed"] == 1]
    cause_clf = RandomForestClassifier(n_estimators=100, random_state=42)
    cause_clf.fit(failed_df[FEATURES], failed_df["cause"])
    joblib.dump(cause_clf, CAUSE_MODEL_PATH)

    print("Models saved.")

if __name__ == "__main__":
    train()
import os
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# ==========================================
# 1. File paths
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(
    BASE_DIR,
    "dataset",
    "phishing_url_dataset.csv"
)

MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "phishing_model.joblib"
)

# ==========================================
# 2. Load dataset
# ==========================================

print("Loading phishing URL dataset...")

df = pd.read_csv(DATASET_PATH)

# Make column names consistent
df.columns = df.columns.str.strip()

if "URL" not in df.columns or "Label" not in df.columns:
    raise ValueError("Dataset must contain URL and Label columns.")

# Remove missing values
df = df.dropna(subset=["URL", "Label"])

# Convert URL to text
df["URL"] = df["URL"].astype(str)

# Convert labels to numbers
df["Label"] = pd.to_numeric(df["Label"], errors="coerce")
df = df.dropna(subset=["Label"])

# Keep only the expected labels
df = df[df["Label"].isin([0, 1])]

# Remove duplicate URLs
df = df.drop_duplicates(subset=["URL"])

print("Dataset loaded successfully!")
print("Total URLs:", len(df))

print("\nLabel distribution:")
print(df["Label"].value_counts())

# Dataset label meaning:
# 0 = Phishing
# 1 = Legitimate

# ==========================================
# 3. Prepare training data
# ==========================================

X = df["URL"]
y = df["Label"].astype(int)

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))

# ==========================================
# 4. Create Machine Learning model
# ==========================================

model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            analyzer="char",
            ngram_range=(3, 5),
            max_features=50000,
            sublinear_tf=True
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=1000,
            class_weight="balanced"
        )
    )
])

# ==========================================
# 5. Train the model
# ==========================================

print("\nTraining ML model...")
model.fit(X_train, y_train)

print("Model training completed!")

# ==========================================
# 6. Evaluate the model
# ==========================================

print("\nEvaluating model...")

y_pred = model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)

print("\n========== MODEL RESULTS ==========")

print(f"\nAccuracy: {accuracy * 100:.2f}%")

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        y_pred,
        target_names=["Phishing", "Legitimate"]
    )
)

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))

# ==========================================
# 7. Save trained model
# ==========================================

os.makedirs(
    os.path.dirname(MODEL_PATH),
    exist_ok=True
)

joblib.dump(model, MODEL_PATH)

print("\n==================================")
print("ML MODEL SAVED SUCCESSFULLY!")
print("==================================")
print("Model location:", MODEL_PATH)
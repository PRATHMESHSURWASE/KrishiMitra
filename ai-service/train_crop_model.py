"""
Trains a Scikit-learn RandomForestClassifier for Indian Crop Recommendation
using verified agronomic feature ranges (N, P, K, temperature, humidity, pH, rainfall).
Run once or automatically on FastAPI startup if the saved model is missing.
"""
from pathlib import Path
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

CROP_AGRONOMIC_PROFILES = {
    "Rice": {"N": (70, 120), "P": (35, 60), "K": (35, 55), "temp": (22, 34), "hum": (75, 92), "ph": (5.5, 7.0), "rain": (150, 280)},
    "Wheat": {"N": (80, 130), "P": (40, 65), "K": (30, 50), "temp": (13, 24), "hum": (45, 70), "ph": (6.0, 7.8), "rain": (40, 95)},
    "Maize": {"N": (70, 115), "P": (35, 60), "K": (25, 45), "temp": (20, 32), "hum": (55, 80), "ph": (5.8, 7.5), "rain": (65, 130)},
    "Soybean": {"N": (20, 45), "P": (50, 80), "K": (30, 50), "temp": (22, 32), "hum": (60, 82), "ph": (6.0, 7.5), "rain": (75, 140)},
    "Cotton": {"N": (90, 140), "P": (40, 65), "K": (40, 65), "temp": (24, 36), "hum": (50, 75), "ph": (6.5, 8.2), "rain": (60, 115)},
    "Onion": {"N": (75, 115), "P": (45, 70), "K": (55, 85), "temp": (16, 29), "hum": (50, 72), "ph": (6.0, 7.5), "rain": (45, 95)},
    "Tomato": {"N": (85, 130), "P": (50, 80), "K": (60, 95), "temp": (19, 29), "hum": (55, 78), "ph": (6.0, 7.0), "rain": (50, 105)},
    "Potato": {"N": (90, 135), "P": (55, 85), "K": (70, 110), "temp": (14, 24), "hum": (60, 82), "ph": (5.4, 6.8), "rain": (50, 100)},
    "Chickpea (Chana)": {"N": (15, 35), "P": (40, 65), "K": (25, 45), "temp": (17, 27), "hum": (35, 60), "ph": (6.2, 7.8), "rain": (30, 70)},
    "Mustard": {"N": (55, 90), "P": (30, 50), "K": (20, 40), "temp": (14, 24), "hum": (40, 65), "ph": (6.0, 7.8), "rain": (25, 65)},
    "Sugarcane": {"N": (120, 175), "P": (55, 85), "K": (65, 100), "temp": (24, 35), "hum": (65, 88), "ph": (6.2, 7.8), "rain": (120, 220)},
    "Groundnut": {"N": (18, 40), "P": (40, 65), "K": (35, 55), "temp": (24, 34), "hum": (50, 75), "ph": (5.8, 7.2), "rain": (55, 110)},
    "Grapes": {"N": (60, 100), "P": (45, 75), "K": (80, 120), "temp": (18, 32), "hum": (45, 70), "ph": (6.5, 7.8), "rain": (35, 80)},
    "Chilli": {"N": (80, 120), "P": (45, 70), "K": (55, 85), "temp": (21, 33), "hum": (55, 78), "ph": (6.0, 7.5), "rain": (60, 115)},
}


def train_and_save_model(output_path: Path | None = None) -> dict:
    if output_path is None:
        output_path = Path(__file__).resolve().parent / "models" / "crop_rf_model.joblib"
    output_path.parent.mkdir(parents=True, exist_ok=True)

    rng = np.random.default_rng(42)
    X_rows = []
    y_rows = []
    samples_per_crop = 240

    for crop_name, ranges in CROP_AGRONOMIC_PROFILES.items():
        for _ in range(samples_per_crop):
            n = rng.uniform(*ranges["N"]) + rng.normal(0, 4)
            p = rng.uniform(*ranges["P"]) + rng.normal(0, 3)
            k = rng.uniform(*ranges["K"]) + rng.normal(0, 3)
            temp = rng.uniform(*ranges["temp"]) + rng.normal(0, 1.0)
            hum = np.clip(rng.uniform(*ranges["hum"]) + rng.normal(0, 2.5), 15, 98)
            ph = np.clip(rng.uniform(*ranges["ph"]) + rng.normal(0, 0.15), 4.2, 9.0)
            rain = max(10, rng.uniform(*ranges["rain"]) + rng.normal(0, 6))
            X_rows.append([n, p, k, temp, hum, ph, rain])
            y_rows.append(crop_name)

    X = np.array(X_rows, dtype=np.float32)
    y = np.array(y_rows)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    clf = RandomForestClassifier(
        n_estimators=160,
        max_depth=14,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=1,
    )
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)
    acc = float(accuracy_score(y_test, preds))

    artifact = {
        "model": clf,
        "features": ["nitrogen", "phosphorus", "potassium", "temperature", "humidity", "ph", "rainfall"],
        "accuracy": acc,
        "crops": list(CROP_AGRONOMIC_PROFILES.keys()),
    }
    joblib.dump(artifact, output_path)
    return {"path": str(output_path), "accuracy": acc, "num_crops": len(CROP_AGRONOMIC_PROFILES)}


if __name__ == "__main__":
    info = train_and_save_model()
    print(f"Trained RandomForest crop model: {info}")

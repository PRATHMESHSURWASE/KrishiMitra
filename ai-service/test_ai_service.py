from io import BytesIO
from fastapi.testclient import TestClient
from PIL import Image
import numpy as np

from main import app


def make_leaf_png(r: int, g: int, b: int) -> bytes:
    arr = np.zeros((160, 160, 3), dtype=np.uint8)
    arr[:, :] = [r, g, b]
    if g > r:
        arr[20:70, 20:70] = [135, 78, 42]
    buf = BytesIO()
    Image.fromarray(arr).save(buf, format="PNG")
    return buf.getvalue()


def run_tests():
    with TestClient(app) as client:
        # 1. Health
        r = client.get("/health")
        assert r.status_code == 200
        assert r.json()["status"] == "ok"

        # 2. Crop Recommendation ML
        r = client.post(
            "/api/ml/recommend-crops",
            json={
                "state": "Maharashtra",
                "district": "Pune",
                "season": "Kharif",
                "soilType": "Black Cotton (Regur)",
                "soilMeasurementsProvided": False,
                "temperature": 27,
                "rainfall": 90,
                "humidity": 68,
                "waterAvailability": "Partial",
            },
        )
        assert r.status_code == 200
        data = r.json()
        assert len(data["recommendations"]) == 5
        assert "NOT fabricated" in data["modelInfo"]["soilDisclaimer"]

        # 3. Disease Detection - spotted leaf
        img_bytes = make_leaf_png(45, 130, 40)
        r = client.post(
            "/api/ml/detect-disease",
            data={"selected_crop": "Tomato"},
            files={"image": ("leaf.png", img_bytes, "image/png")},
        )
        assert r.status_code == 200
        res = r.json()
        assert res["identifiedCrop"] == "Tomato"
        assert "possibleDisease" in res

        # 4. Disease Detection - dark/uncertain image
        dark_bytes = make_leaf_png(5, 5, 5)
        r = client.post(
            "/api/ml/detect-disease",
            data={"selected_crop": "Onion"},
            files={"image": ("dark.png", dark_bytes, "image/png")},
        )
        assert r.status_code == 200
        assert r.json()["isUncertain"] is True

        # 5. Multilingual Assistant (Hindi)
        r = client.post(
            "/api/ai/chat",
            json={
                "message": "Where should I sell my onion for highest profit?",
                "language": "hi",
                "farmerContext": {"farmerName": "Ramesh", "state": "Maharashtra", "district": "Pune"},
            },
        )
        assert r.status_code == 200
        assert r.json()["language"] == "hi"
        assert "नमस्ते" in r.json()["reply"]

        print("ALL_AI_SERVICE_TESTS_PASSED")


if __name__ == "__main__":
    run_tests()

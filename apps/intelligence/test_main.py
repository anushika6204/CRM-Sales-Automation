from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    assert client.get("/health").status_code == 200

def test_forecast_calculation():
    response = client.post("/v1/analytics/forecast", json={
        "period_days": 30,
        "opportunities": [
            {"stage": "qualified", "value": 1000, "age_days": 5},
            {"stage": "proposal", "value": 2000, "age_days": 8},
            {"stage": "won", "value": 3000, "age_days": 12},
        ],
    })
    assert response.status_code == 200
    body = response.json()
    assert body["weighted_pipeline"] == 4250.0
    assert body["closed_won"] == 3000.0

def test_import_validation_failure():
    response = client.post("/v1/import/validate", json=[{"name": "", "email": "bad"}])
    assert response.status_code == 200
    assert response.json()["invalid"] == 1

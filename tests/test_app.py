import pytest
from app import app, STORY_CONFIG


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_index_renders_all_five_scenes(client):
    response = client.get("/")
    assert response.status_code == 200
    html = response.get_data(as_text=True)

    assert STORY_CONFIG["project_title"] in html
    assert "scene-1" in html
    assert "scene-2" in html
    assert "scene-3" in html
    assert "scene-4" in html
    assert "scene-5-yes" in html
    assert "scene-5-no" in html
    assert "letter-modal" in html


def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.get_json()
    assert data["status"] == "ok"


def test_config_endpoint(client):
    response = client.get("/api/config")
    assert response.status_code == 200
    data = response.get_json()
    assert data["recipient_name"] == "Susie"
    assert "endings" in data
    assert "yes" in data["endings"]
    assert "no" in data["endings"]

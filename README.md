# The Garden Between Daylight & Starlight

A five-page interactive romantic storybook web experience built for **Susie** with **Python Flask**, **GSAP + MotionPathPlugin**, **layered SVG illustrations**, and a **Canvas particle engine**.

## Project Structure

```text
the-garden-for-susie/
├── app.py                  # Flask server & central STORY_CONFIG
├── requirements.txt        # Flask, Gunicorn, pytest
├── Procfile                # Gunicorn start command
├── render.yaml             # Render free-tier blueprint
├── templates/
│   └── index.html          # Five-page layered SVG & UI experience
├── static/
│   ├── css/
│   │   ├── design-system.css
│   │   ├── scenes.css
│   │   └── animations.css
│   └── js/
│       ├── animation-engine.js
│       ├── interactions.js
│       ├── scene-manager.js
│       └── main.js
└── tests/
    └── test_app.py
```

## Personalising Messages

Open `app.py` and edit `STORY_CONFIG` (recipient name, sender name, hidden garden messages, and the final postcard letter).

## Running & Testing Locally

```bash
python -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
pytest
python app.py
```

Visit `http://127.0.0.1:5000` in your browser.

## Uploading to GitHub (Browser Method)

1. Go to [github.com/new](https://github.com/new) and create a **brand-new** repository named `the-garden-for-susie`.
2. Unzip `the-garden-for-susie.zip` on your computer.
3. In the new empty repository, click **uploading an existing file**, drag all files and folders from inside `the-garden-for-susie/` into the browser, and click **Commit changes**.

## Deploying for Free on Render

1. Sign in at [render.com](https://render.com) with your GitHub account.
2. Click **New + → Web Service** (or **Blueprint** to use `render.yaml` automatically).
3. Select your new `the-garden-for-susie` repository.
4. Set:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
   - **Instance Type**: **Free**
5. Click **Create Web Service**. Once live, share the generated `.onrender.com` link with Susie.

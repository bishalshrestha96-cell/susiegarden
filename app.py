import os
from flask import Flask, render_template, jsonify

app = Flask(__name__)

# ==============================================================================
# CENTRAL STORY CONFIGURATION
# Edit these values to personalise the experience for Susie.
# ==============================================================================
STORY_CONFIG = {
    "recipient_name": "Susie",
    "sender_name": "Yours Always",
    "project_title": "The Garden Between Daylight & Starlight",
    "welcome": {
        "headline": "A Little World, Just for You, Susie.",
        "subtitle": "I made something a little different for you. Shall we explore?",
        "cta": "Let's Begin ❤️",
    },
    "garden": {
        "headline": "Take a Little Walk With Me.",
        "subtitle": "Every little corner has something waiting to be discovered.",
        "cta": "Continue Exploring →",
        "hidden_messages": [
            "You make even ordinary days feel like a quiet fairytale.",
            "Every time you smile, the whole world feels a little brighter.",
            "No matter how busy life gets, you're always my favourite thought.",
        ],
    },
    "flower_scene": {
        "headline": "Someone Has Something for You...",
        "subtitle": "Well... he seems a little nervous. 😊",
        "cta": "What Does He Want to Ask? →",
    },
    "question_scene": {
        "question": "Do you need me today? ❤️",
        "yes_label": "YES ❤️",
        "no_label": "NO 🥺",
    },
    "endings": {
        "yes": {
            "headline": "I'll wait for you. ❤️",
            "subtitle": "Take your time, Susie. Some people are worth waiting for.",
            "cta": "Read Your Little Surprise 💌",
        },
        "no": {
            "headline": "Okay, I'll get some sleep then. 😴",
            "subtitle": "Sweet dreams, Susie. I'll be here whenever you need me. ❤️",
            "cta": "Read Your Little Surprise 💌",
        },
    },
    "final_letter": {
        "greeting": "Dearest Susie,",
        "paragraphs": [
            "I wanted to build you a little corner of the internet that belongs only to you—a quiet garden where daylight turns to starlight, and where every flower blooms just a little brighter when you're around.",
            "Whether today feels bright and effortless, or you just need a quiet moment to rest, remember that I'm always in your corner, cheering for you and waiting with a smile.",
            "Thank you for being you. You are my favourite story.",
        ],
        "signoff": "With all my heart,",
        "postscript": "P.S. You can replay this anytime you want a little magic.",
    },
}


@app.route("/")
def index():
    """Render the main five-page interactive storybook experience."""
    return render_template("index.html", config=STORY_CONFIG)


@app.route("/health")
def health():
    """Health check endpoint for Render and monitoring."""
    return jsonify({"status": "ok", "project": STORY_CONFIG["project_title"]}), 200


@app.route("/api/config")
def get_config():
    """Expose story configuration as JSON for client-side hydration if needed."""
    return jsonify(STORY_CONFIG), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)

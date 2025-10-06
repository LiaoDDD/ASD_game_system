# Chinese Typing & Social Scenarios Practice Game

An educational web app built with FastAPI and vanilla JavaScript to help students practice Chinese typing and social scenarios.

Purpose: this game is designed to support autistic students in building typing skills and rehearsing everyday social situations in a structured, low‑stress way. The interface is simple, feedback is immediate, and difficulty can be adjusted.

Built by Vibe Coding.

## Features

- Two modes: typing fruits (with levels) and multiple‑choice social scenarios.
- Immediate feedback with scoring and a clear “correct” animation.
- Level selection (for typing mode) and shuffled options (for scenarios).
- Responsive layout; keyboard‑friendly interactions.

## Project Structure

```
word_practise/
├── main.py                # FastAPI app and API endpoints
├── templates/
│   └── index.html         # Single-page shell
├── static/
│   ├── css/
│   │   └── style.css      # Styling
│   ├── js/
│   │   └── game.js        # Frontend logic
│   └── images/            # Question images
├── requirements.txt       # Pinned Python dependencies
└── word/                  # (Checked-in virtualenv; not recommended to commit)
```

Note: the `word/` directory is a local virtual environment currently checked into the project. In a typical repository you should ignore it via `.gitignore` and install dependencies from `requirements.txt` instead.

## Setup & Run

Option A — create your own virtual environment (recommended):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Option B — use the bundled virtual environment (if present):

```bash
source word/bin/activate
pip install -r requirements.txt  # ensure packages match
uvicorn main:app --reload --port 8000
```

Open http://localhost:8000 in your browser.

## How to Play

1. Enter your name to start.
2. Choose a mode: Typing or Social Scenarios.
3. For Typing: look at the fruit image and type the exact Chinese word; for Scenarios: pick the best sentence for the situation.
4. Submit your answer to see immediate feedback and score updates.
5. Click “Next” to continue; a final score is shown at the end.

## API Overview

- `GET /` – renders the main page.
- `GET /game_modes` – lists available modes and metadata.
- `GET /get_levels?mode=...` – lists levels for modes that have them.
- `POST /start_game` – starts a session and returns the first question.
- `POST /check_answer` – checks the current answer and updates the score.
- `POST /next_question` – advances to the next question or ends the game.

## Notes & Next Steps

- Accessibility and tolerance: consider normalizing answers (whitespace/variants) and adding audio prompts or hints to better support diverse learners.
- Repository hygiene: add a `.gitignore` to exclude local environments (`word/`, `.venv/`) and large files; consider Git LFS for images.
- Deployment: a Dockerfile can be added for consistent deployment across machines.

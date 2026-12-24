# Contributing to Larping

Start with a small, reproducible example. A Markdown file and the link that fails to resolve are usually more useful than a screenshot of an entire vault.

## Propose a change

Use the [issue forms](https://github.com/H0NEYP0T-466/Larping/issues/new/choose) for bugs and feature requests. Include the operating system, browser, input method and steps for a bug. For a new interaction, describe the task, a keyboard or mouse alternative, and the behavior when tracking is unavailable. Keep real notes, voice clips, camera footage and personal paths out of reports.

Use the [security policy](SECURITY.md) for sensitive reports. Our [code of conduct](CODE_OF_CONDUCT.md) applies throughout the project.

## Development setup

Fork the repository and follow the [quick start](README.md#quick-start) using your fork's clone URL. Create a focused branch from the latest upstream `main`. Run commands from the repository root.

| Area | Start here |
| --- | --- |
| Vault indexing, Markdown, local HTTP and speech | [app.py](app.py) |
| Text features, projections and clustering | [analysis_views.py](analysis_views.py) |
| Editor, search, navigation and saving | [ui/app.js](ui/app.js) |
| Animation, coordinates and hit testing | [ui/atlas.js](ui/atlas.js) |
| Tracking and gesture interpretation | [ui/loader.js](ui/loader.js) and [ui/hands.js](ui/hands.js) |
| Layout and styles | [ui/index.html](ui/index.html) and [ui/style.css](ui/style.css) |

Keep Python functions small and JavaScript in ES modules. Preserve the existing indentation of surrounding code. Keep analytical calculations out of the frame loop. A moving star must use the same position for drawing and selection. Keep file writes behind explicit user actions.

### Dependencies

[requirements.txt](requirements.txt) pins the Python packages used by this checkout. Markdown-it-py and mdurl handle Markdown and URLs. Pillow builds image previews. NumPy, SciPy and scikit-learn power the analytical views. Narwhals, joblib and threadpoolctl support that stack.

The browser uses Canvas, MediaDevices and MediaRecorder. Bundled MediaPipe Tasks Vision files include JavaScript, WebAssembly and hand model weights. Preserve [the license](ui/LICENSE) and [notices](ui/NOTICE) when updating them. Voice input has separate [optional requirements](README.md#hands-and-voice). There is no npm build step.

## Running checks

Install FFmpeg and Node.js for media and syntax checks. The browser tests use Python Playwright and its Chromium headless shell. The test scripts activate the local Hermes environment when present, otherwise the repository virtual environment. Install Playwright in the environment the scripts will use.

```bash
source .venv/bin/activate
python -m pip install playwright
python -m playwright install chromium
python -m py_compile app.py analysis_views.py
for file in ui/app.js ui/atlas.js ui/hands.js ui/loader.js; do
  node --input-type=module --check < "$file" || exit 1
done
bash atlas_test.sh
bash check.sh
bash gesture_test.sh
```

Use a disposable checkout. The scripts create and modify fixtures below `test-data/`. Keep private files out of that directory. Ports 8782, 8791 and 8793 must be free.

| Check | Coverage |
| --- | --- |
| [atlas_test.sh](atlas_test.sh) | All seven layouts, single-parent grouping, motion, zoom, file selection and media previews |
| [check.sh](check.sh) | Drafts, explicit save, task toggles, move, trash, restore and hand detection with a sample image |
| [gesture_test.sh](gesture_test.sh) | Synthetic landmark input for pinching controls, typing and quitting |
| [backend_test.py](backend_test.py) | External edits, unsafe paths and English transcription |

Run `.venv/bin/python backend_test.py` when Voxtype, Base.en and the test file `~/.local/share/voxtype/models/jfk.wav` are available. Simulated inputs do not measure real camera accuracy. For hand changes, include a manual check if possible. Report any tests you could not run.

## Pull requests

Push your branch to your fork and open a pull request against `main`. Link the issue, describe the observed change and add a regression test where practical. Update the relevant instructions when controls, storage or dependencies change. Use sample data in any visual evidence. Run `git diff --check` and review the files you are publishing.

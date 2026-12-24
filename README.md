# Larping

Explore your Markdown vault as a moving galaxy, a neural map, or five other interactive views. Point and pinch to open notes, follow links, and dictate changes offline.

![Larping in Galaxy view with a synthetic test vault](docs/galaxy.png)

A local desktop atlas for ordinary Markdown vaults. Open **Larping** in the Linux app launcher, or run `./start.sh`. The desktop window uses an isolated Brave profile. For a regular browser run `./start.sh --server` and visit http://127.0.0.1:8777/.

## Quick start

Use Linux with Python 3.11 and Brave for the desktop window, or any recent Chromium browser for server mode.

```bash
git clone https://github.com/H0NEYP0T-466/Larping.git
cd Larping
python3.11 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
./start.sh --server
```

Open [Larping on localhost](http://127.0.0.1:8777/). To use the desktop window instead, stop the server and run `./start.sh` with `brave` on your PATH.

## First visit

Choose the vault root, for example `~/Obsidian/MyVault`, then **Use this folder**. The location is stored in `~/.local/share/larping/vault`. Use the vault button to change it. Hand control is optional. A first camera or microphone permission request must be approved through the browser. Closing the desktop app with × stops the local server.

## Motion and zoom

Galaxy turns once every 64 seconds at 1×. Brighter file stars orbit their planets independently. Rotation slows as you zoom in and briefly holds when you point at a target. Motion starts on each launch. Use **Pause / Resume motion** in the header and **Graph → Animation speed** for 0.5× through 4×. Brain and the other views show pulses on active connections.

Zoom out with **−**, the minus key, the wheel down, or by bringing two hands closer. Zoom in with **+**, the wheel up, or by spreading your hands. **Fit** or **0** returns to 100% and centers the graph.

## Navigate

- Galaxy uses planets for folders and orbiting stars for notes. Brain groups the same content into neural clusters. Grove is a stylized branching arrangement of groups, and River arranges groups by last edit month. The layout choice persists.
- Select a group to drill down, a star to read, or hover for an excerpt. Drag to pan. Use the wheel or + and − to zoom. Fit resets the view. Graph controls labels, connections and cards. Every visible regular file is plotted. Labels, folder markers and preview cards are limited to reduce overlap. Zoom into a dense patch or use search to separate points. Shared parent directories are skipped for grouping only. The saved root stays unchanged.
- **Density** shows overlapping Mapper groups. **PCA** shows the first two principal components with slight jitter to distinguish duplicate coordinates. **Centroid** ranks distance to the mean, placing typical files inside and outliers toward the rim. Hover over a point for its scores. The first use runs locally and takes a few seconds.
- The analysis uses TF-IDF and a truncated SVD on file paths, tags and up to 2,400 characters per Markdown note. Attachments use path and filename only. Density uses overlapping bins of the PCA projection, clustering in the latent space, and links groups with shared members. The graph displays the strongest group links. The neighbor radius shown on hover uses the PCA plane. These views describe vault content, not time spent reading.
- Choose Notes, Media or Files to narrow the index. Raster images, browser-supported video/audio and text snippets are read-only previews. Other attachments show metadata. Search scans note contents and all visible file paths. Only Markdown notes are editable.
- Ctrl K searches filenames and content within the current scope. Choose Whole vault to clear filters. Use Tags, Tasks, Orphans, favorites, recent notes or Today for quick access.
- The Links panel lists incoming and outgoing links and opens a neighborhood view. Wikilinks, aliases, local raster images, task checkboxes, tables and fenced code are supported. Ambiguous duplicate names favor a note in the same folder. This is not the Obsidian plugin runtime.

## Hands and voice

Pan with an open palm. Spread two hands to zoom in or bring them closer to zoom out. Point the index finger, touch thumb and index together, then separate to click. Hold and move to drag the map. Point near the top or bottom of a scrollable list to scroll. A pinch on a text field opens the screen keyboard. Controls adjusts reach and pinch sensitivity. Keep the hand lit and in camera view. Hand preference persists in this browser profile. Use Stop to release the camera.

Select Dictate, speak and select Finish dictation. English runs through local Voxtype and Whisper Base.en. Click EN to cycle to experimental Urdu or Hindi translation to English via multilingual Whisper Tiny. Check the result before saving. Translation produces English meaning, not Roman Urdu transliteration. The microphone stops after approximately three minutes. Audio is converted by FFmpeg in a temporary directory and cleared after transcription.

## File safety

Save explicitly with Ctrl S or Save. A new draft is written on first save. Moving, creating a folder, trashing and restoring are separate file operations. Moving does not rewrite other notes. External changes block stale writes. Refresh reindexes external edits, then reopen the note. Hidden paths and symbolic links are excluded. Trash stores notes inside the vault under `.larping-trash` until restored. Keep independent backups. The local server binds to loopback and checks host, origin and a session token. Do not expose it as a public server.

## Local setup and tests

MediaPipe runtime and hand tracking weights are bundled under `ui/` with their license and notice. Optional voice features require FFmpeg and Voxtype with the Whisper Base.en model installed locally. For experimental Urdu and Hindi translation, place the [multilingual Whisper Tiny model](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin) at `models/ggml-tiny.bin`. Speech weights are excluded from Git.

Browser tests require FFmpeg, Python Playwright and Chromium (`python -m playwright install chromium` in the test environment).

Run `bash check.sh` and `bash gesture_test.sh` for disposable vault browser checks. The former uses a [MediaPipe hand fixture](https://storage.googleapis.com/mediapipe-tasks/hand_landmarker/woman_hands.jpg). The latter injects synthetic landmarks to exercise screen targeting. Run `.venv/bin/python backend_test.py` for conflict, traversal and voice checks with Voxtype's JFK fixture.

## Atlas checks

Run `bash atlas_test.sh` for the single-parent regression, all seven layouts and image, video and text previews.

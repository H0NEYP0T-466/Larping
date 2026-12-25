<h1 align="center">
  <img src="docs/assets/banner.svg" width="100%" alt="Larping — Follow a link. Find a constellation.">
</h1>

<p align="center">
  <a href="#quick-start"><img src="docs/assets/platform.svg" alt="Platform: Linux"></a>
  <a href="requirements.txt"><img src="docs/assets/python.svg" alt="Tested with Python 3.11"></a>
  <a href="LICENSE"><img src="docs/assets/license.svg" alt="License: MIT"></a>
  <a href="#choose-a-view"><img src="docs/assets/views.svg" alt="Seven atlas views"></a>
</p>

Open a folder of Markdown notes, pinch a star to read it, and follow its links to see which ideas connect. You can also do the whole walkthrough with a mouse and keyboard.

**[Quick start](#quick-start)** · [Requirements](#requirements) · [Dependencies](#dependencies) · [Watch the tour](docs/assets/tour.mp4) · [Hand controls](#hands-and-voice) · [File safety](#file-safety)

[![Galaxy view of the sample vault, with folders as planets and 396 Markdown notes as stars](docs/galaxy.png)](docs/assets/tour.mp4)

The recording switches from Galaxy to Brain, searches for a note and follows a wikilink. It uses a synthetic vault and mouse input.

<a id="requirements-and-dependencies"></a>

## Requirements

<p align="center">
  <a href="#quick-start"><img src="docs/assets/badges/linux.svg" alt="Linux"></a>
  <a href="#quick-start"><img src="docs/assets/badges/bash.svg" alt="Bash"></a>
  <a href="#quick-start"><img src="docs/assets/badges/git.svg" alt="Git"></a>
  <a href="#quick-start"><img src="docs/assets/badges/python.svg" alt="Python 3.11"></a>
  <a href="#quick-start"><img src="docs/assets/badges/chromium.svg" alt="Chromium"></a>
</p>

For the browser app, use Linux with Bash, Git, Python 3.11 with `venv` and `pip`, and a Chromium browser. You can explore and edit notes with a mouse and keyboard.

## Dependencies

### Python packages

<p align="center">
  <a href="https://pypi.org/project/markdown-it-py/4.4.0/"><img src="docs/assets/badges/markdown-it-py.svg" alt="markdown-it-py 4.4.0"></a>
  <a href="https://pypi.org/project/mdurl/0.1.2/"><img src="docs/assets/badges/mdurl.svg" alt="mdurl 0.1.2"></a>
  <a href="https://pypi.org/project/numpy/2.4.3/"><img src="docs/assets/badges/numpy.svg" alt="numpy 2.4.3"></a>
  <a href="https://pypi.org/project/scipy/1.17.1/"><img src="docs/assets/badges/scipy.svg" alt="scipy 1.17.1"></a>
  <a href="https://pypi.org/project/scikit-learn/1.9.1/"><img src="docs/assets/badges/scikit-learn.svg" alt="scikit-learn 1.9.1"></a>
  <a href="https://pypi.org/project/pillow/12.3.0/"><img src="docs/assets/badges/pillow.svg" alt="pillow 12.3.0"></a>
  <a href="https://pypi.org/project/narwhals/2.26.0/"><img src="docs/assets/badges/narwhals.svg" alt="narwhals 2.26.0"></a>
  <a href="https://pypi.org/project/threadpoolctl/3.7.0/"><img src="docs/assets/badges/threadpoolctl.svg" alt="threadpoolctl 3.7.0"></a>
  <a href="https://pypi.org/project/joblib/1.6.0/"><img src="docs/assets/badges/joblib.svg" alt="joblib 1.6.0"></a>
</p>

The [quick start](#quick-start) installs all nine packages from [requirements.txt](requirements.txt) in one step.

| Python package | Pinned version | Purpose |
| --- | --- | --- |
| `markdown-it-py` | 4.4.0 | Render Markdown previews |
| `mdurl` | 0.1.2 | Parse URLs in Markdown links |
| `pillow` | 12.3.0 | Generate image previews |
| `numpy` | 2.4.3 | Store and transform file vectors |
| `scipy` | 1.17.1 | Support sparse matrices and numerical operations |
| `scikit-learn` | 1.9.1 | Extract text features, project vectors and cluster files |
| `narwhals` | 2.26.0 | Support dataframe interoperability in scikit-learn |
| `joblib` | 1.6.0 | Support parallel operations in scikit-learn |
| `threadpoolctl` | 3.7.0 | Manage native numerical library threads |

### Optional features

<p align="center">
  <a href="#hands-and-voice"><img src="docs/assets/badges/brave.svg" alt="Brave"></a>
  <a href="#hands-and-voice"><img src="docs/assets/badges/mediapipe.svg" alt="MediaPipe"></a>
  <a href="#hands-and-voice"><img src="docs/assets/badges/ffmpeg.svg" alt="FFmpeg"></a>
  <a href="#hands-and-voice"><img src="docs/assets/badges/voxtype.svg" alt="Voxtype"></a>
  <a href="#hands-and-voice"><img src="docs/assets/badges/whisper.svg" alt="Whisper"></a>
</p>

| Feature | Additional requirements |
| --- | --- |
| Desktop window | Brave available as `brave` on your PATH |
| Hand controls | Webcam and camera permission. MediaPipe, WebAssembly and the hand model are bundled. |
| English dictation | Microphone permission, FFmpeg, Voxtype and Whisper `base.en` |
| Urdu or Hindi to English | Dictation tools plus the [multilingual Tiny model](#hands-and-voice) |

### Development and testing

<p align="center">
  <a href="CONTRIBUTING.md#running-checks"><img src="docs/assets/badges/node.js.svg" alt="Node.js"></a>
  <a href="CONTRIBUTING.md#running-checks"><img src="docs/assets/badges/playwright.svg" alt="Playwright"></a>
</p>

[Development checks](CONTRIBUTING.md#running-checks) use Node.js for syntax checks, FFmpeg for media fixtures and Python Playwright with its Chromium headless shell for browser tests.

## Quick start

Run these commands in a terminal.

```bash
git clone https://github.com/H0NEYP0T-466/Larping.git
cd Larping
python3.11 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python sample.py
./start.sh --server
```

Open [127.0.0.1:8777](http://127.0.0.1:8777/) on the same computer. Leave the terminal running. To use a separate desktop window, stop the server with Ctrl+C and run `./start.sh` with `brave` on your PATH.

## First visit

1. Click **Choose vault** and select the cloned repository’s `test-data/Example` directory. Click **Use this folder**. On a fresh sample you should see **396 notes in 12 folders**.
2. Press **Ctrl+K**, type `Astronomy 1.md` and open the result. Follow **Garden 3** in the preview.
3. Select **Split**, add a line and press **Ctrl+S**. Reopen the note to check your edit.
4. Use the vault button in the header to choose your own Markdown folder. Larping remembers the path in `~/.local/share/larping/vault`.

An existing Obsidian vault works directly. Larping reads Markdown and a subset of Obsidian syntax, including wikilinks, aliases and local image embeds. Obsidian plugins do not run here.

## Choose a view

| View | What to look for |
| --- | --- |
| Galaxy | Choose a planet to explore a folder. Hover over a star for an excerpt. |
| Brain | Follow the highlighted connections between folder clusters. |
| Grove | Explore a branching arrangement of folder groups. |
| River | Find notes by the month they were last edited. |
| Density | Explore groups of files with overlapping text and path features. |
| PCA | Compare files along the two directions of greatest variation. |
| Centroid | Look near the middle for typical files and near the rim for outliers. |

The atlas plots each indexed file. It limits labels, cards and folder markers to keep crowded areas readable. Shared parent folders are skipped when grouping. Your saved vault root stays the same.

<details>
<summary>How the three analysis views work</summary>

[The local analysis](analysis_views.py) uses file paths, names, up to 15 extracted tags and the first 2,400 characters of Markdown content. Attachments contribute their paths and names. Larping weights terms with TF-IDF, reduces the vectors with truncated SVD and normalizes them.

Density clusters files inside overlapping bins on the PCA plane. Shared members connect Mapper groups. The displayed neighbor radius is measured on that plane. PCA adds small visual offsets to separate coincident points. Centroid ranks files by distance from the mean vector. These views describe the indexed content. They do not measure reading time or attention.

</details>

## Navigate

**Ctrl+K** searches file paths and Markdown contents within the current scope. Choose **Whole vault** to clear the scope and filters. Use **Tasks** to find unchecked items, **Orphans** to find notes without resolved connections, and **Today** to open a daily note using Pakistan time.

Open **Links** to see backlinks and outgoing links, or choose **Show neighborhood** to isolate the connected notes. Use a full vault-relative path when duplicate filenames make a wikilink ambiguous. Read, Write and Split views support editing Markdown with tables, fenced code and task checkboxes.

### Motion and zoom

| Action | Mouse or keyboard | Hand gesture |
| --- | --- | --- |
| Open a file | Click | Point, pinch and release |
| Pan | Drag the atlas | Move an open palm |
| Zoom in | Wheel up or `+` | Spread two hands |
| Zoom out | Wheel down or `-` | Bring both hands closer |
| Recenter at 100% | Fit or `0` | Pinch Fit |

Galaxy makes one turn in about 64 seconds at 1× when uninterrupted. Rotation slows when zoomed in and briefly holds while you aim. **Pause** lasts for this session. Use **Graph** to change speed from 0.5× to 4× or toggle links, labels and preview cards.

## Hands and voice

Select **Hand off** to start the camera and approve the browser permission. Point with your index finger. Touch your thumb to it, then release. Pinch a text field for the screen keyboard. Point near a list’s upper or lower edge to scroll. **Controls** adjusts reach and pinch sensitivity. **Stop** releases the camera. The browser remembers whether hand control was enabled.

For dictation, install FFmpeg and Voxtype with Whisper Base.en locally. Open a note, select **Dictate**, speak and select **Finish dictation**. Review the inserted text before saving. Recordings stop after about three minutes.

For experimental Urdu or Hindi speech translated into English, place [Whisper Tiny multilingual](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin) at `models/ggml-tiny.bin`. Click **EN** to cycle languages. Translation produces English meaning rather than phonetic spelling. Speech weights are separate downloads.

## File safety

- **Save writes to your actual vault.** Drafts stay unsaved until you choose Save or press Ctrl+S. Folder creation, moves, trash and restore are separate operations. Moving a note leaves links in other files unchanged.
- Trash keeps notes in `.larping-trash` inside the vault. Restore them from **Trash**. Keep independent backups.
- Hidden paths and symlinks are excluded. Only Markdown notes are editable. Images, browser-supported audio and video, text snippets and attachment metadata are read-only.
- The server listens on loopback. Keep it private. Camera tracking runs on the device. See the [MediaPipe notice](ui/NOTICE) for metrics information. FFmpeg uses a temporary directory for transcription audio.

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| A save reports an external change | Copy your draft somewhere safe. Refresh the vault, reopen the file and merge your edit. |
| A file seems missing | Clear search and filters with Whole vault, then Refresh. Check for a hidden path, symlink or unreadable file. |
| The cursor misses a target | Light your hand from the front, adjust reach in Controls and pause the animation. |
| The server port is busy | Run `LARP_PORT=8799 ./start.sh --server` and open the address it prints. |
| Dictation fails | Check that `ffmpeg` and `voxtype` are on PATH and the selected model is installed. |

## Local setup and tests

[Development and tests](CONTRIBUTING.md) covers the Python dependencies, browser fixtures and checks for all seven views. [Atlas checks](#atlas-checks) exercise a nested vault with more than a thousand files.

### Atlas checks

Run `bash atlas_test.sh` after [setting up the test tools](CONTRIBUTING.md#running-checks). The test opens a moving star, checks zoom and pause, counts files in every layout and previews image, video and text attachments.

## Project information

[Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/H0NEYP0T-466/Larping/issues/new/choose) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

Larping’s original code is available under the [MIT License](LICENSE). Bundled components retain their own terms. See the [MediaPipe license](ui/LICENSE), [notices](ui/NOTICE) and [test fixture source](https://storage.googleapis.com/mediapipe-tasks/hand_landmarker/woman_hands.jpg).

<p align="center">Made with 💜 by <a href="https://github.com/H0NEYP0T-466">H0NEYP0T-466</a></p>

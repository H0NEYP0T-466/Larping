# Reporting security issues

Email [Muhammad Fezan](mailto:fezan1029@gmail.com?subject=Larping%20security%20report) with the subject **Larping security report**. Keep vulnerability details out of public issues and pull requests.

Include the commit or branch, operating system, browser, expected behavior, observed impact and a minimal reproduction using invented notes. Remove credentials, usernames, personal paths and recordings. Indicate whether the issue still occurs on the current `main` branch if you can check safely.

The maintainer will assess the report, reproduce the behavior when possible and coordinate a fix and disclosure with the reporter. No release-specific support window or response deadline is published.

## Local data boundaries

- Run the server on your own computer. Keep its loopback address private. Do not expose it through a tunnel or reverse proxy.
- Larping can modify files in the vault you choose. Test changes on a copy. Trash is inside that vault and cannot replace independent backups.
- Stop camera tracking when finished. Dictation uses temporary audio files. Review the bundled [MediaPipe notice](ui/NOTICE) for details about usage metrics.
- Report unexpected file access, unsafe Markdown rendering or camera and microphone activity through the private channel above.

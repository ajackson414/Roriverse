# RoriVerse

A touch-friendly game made for Rori by Mom, Ashley. Play for records in the Challenge Circuit, care for Lily and Thor at the Dog Salon, design rooms and draw in the creative studios, or explore the 26 investigations on Expedition Island. Rori and Aisy keep separate wardrobes and saved outfits.

Progress lives in the browser. Use **Settings → Export backup** before moving to another device. A backup includes local messages and the parent PIN, so keep it private.

## Make music

Choose Music Studio in Starlight Arcade or open it from the Playhouse Music room. Try **Hear it** for a short example, then follow the lesson on the grid. Each part has four beats with a halfway point marked &. Play the keyboard with A S D F G H J K or tap the keys. **Play keys into loop** records to the nearest grid position. Mix controls pitch, volume, mute and echo. Song arranges up to 16 bars and exports a mono WAV.

The three projects save notes, arrangement and mixer settings in the game backup. Microphone recording requires HTTPS or localhost and browser permission. Use headphones for the four-beat count-in and backing track. A whole-song vocal overrides individual takes for song playback and export. Voice takes stay in memory only and clear on leaving the studio. Download a WAV before leaving to keep a mix with vocals.

## Work on the game

```bash
node scripts/build.mjs
python -m http.server 3000
```

Open `http://localhost:3000/`. The static site needs no backend or JavaScript package installation. Edit `src/`, `styles/`, or `index.html`, then rebuild. Commit the regenerated `game.js` and `sw.js` alongside source changes so GitHub Pages can serve the project directly.

- `src/core.js` owns the shell, navigation, and shared UI. `src/save.js` owns the save format and migration. Features register navigation or render hooks when they need setup and cleanup.
- `src/home.js` defines the world directory and settings. The feature files own Fashion Studio, Starlight Arcade, the bakery, playhouse, gymnastics and pets, and Expedition Island.
- `src/challenge-board.js` ties playable objectives into shared records and rotating contracts. The individual activities keep their own rules and submit completed scores.
- `src/expedition-cases.js` contains the investigation content. The regression suite runs every case through the game.
- `assets/art/` and `aisy.webp` hold the original artwork. The build uses the files as-is.
- `src/service-worker.js` caches the playable site. The build derives the cache version from the shipped files. An installed update activates after existing game tabs are closed.

## Check a change

```bash
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
node scripts/build.mjs --check
python tests/regression.py
```

Set `CHROMIUM_PATH` to use a specific Chromium executable. Run a focused check during development with `python tests/regression.py -k arcade` or `python tests/regression.py -k playhouse`. Run the complete suite before shipping changes that touch shared controls or saves. GitHub Actions runs the build check and browser suite on pushes and pull requests.

The suite covers navigation at three widths, mouse and touch controls, all destinations and arcade games, both wardrobes, all island investigations and recipes, existing saves, the parent portal, backup restore, and offline reload. To run in WebKit, install it with `python -m playwright install webkit` and set `RORIVERSE_TEST_ENGINE=webkit`. Safari’s Add to Home Screen flow requires a physical iPhone.

## Hosting

GitHub Pages can serve the root of `main` without a separate build step. The artwork shows recognizable family members, including children. Confirm the intended audience before enabling public hosting, and keep personal backups out of the repository.

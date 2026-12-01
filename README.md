# Romina ♡ Let Me Love You

A responsive Persian-language romantic one-page website, made with HTML, CSS and vanilla JavaScript.

## Features

- Lavender-and-white puppy image as the full-page background
- English section titles, Persian navigation and Persian body text
- Persian love letter using the wording supplied by the site owner
- Main gift box opens after exactly three clicks/taps, reveals “I LOVE YOU”, and launches 88 hearts
- Four additional interactive surprises with upgraded, high-detail lavender artwork: Mystery Gift, Message in a Bottle, A Flower For You, and Scratch My Heart
- Ornate scratch-to-reveal card with a pearlescent foil surface
- The four hidden surprises unlock a full-screen “One Last Surprise” finale
- Magical night mode with twinkling stars (preference is saved when browser storage is available)
- Local music player: visitors select their own audio file; no Spotify or streaming service is used
- Responsive layout for phones and desktop screens; touch and mouse interactions are supported

## Run locally

Open `index.html` in a modern browser. For best results, use VS Code Live Server.

## Add your own music

Open the music button at the top and choose an audio file from your device. It will play on that device only. To make a track available to all GitHub Pages visitors, add an audio file you are allowed to publish to `assets`, then add a `<source src="assets/your-song.mp3" type="audio/mpeg">` inside the `backgroundMusic` audio element. Browsers may require the visitor to press Play.

## Publish with GitHub Pages

1. Create a GitHub repository.
2. Upload all contents of this folder (make sure `index.html` is in the repository root).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)`, then save.

## Personalize

- Replace `assets/lavender-puppies.jpg` to change the background (keep the same filename).
- Edit the letter and poems in `index.html`.
- The transparent surprise cutouts are in `assets/gift-art.png`, `assets/bottle-art.png`, `assets/flower-art.png`; the Scratch My Heart ornamental outline is in `assets/scratch-card-frame.svg`.
- Persian text uses Noto Nastaliq Urdu with Vazirmatn/system fallbacks. English display headings use Cormorant Garamond. Google Fonts are loaded when reachable.

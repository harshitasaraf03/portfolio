# harshita saraf, portfolio

A static website. No build step and nothing to install: `index.html` is the whole entry point.

## See it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` by double-clicking will not work fully, because browsers block the bubbles' pictures and the music that way.

## Put it online

Any static host works (Vercel, Netlify, Cloudflare Pages, GitHub Pages). Choose "no framework", leave the build command empty, and use the repository root as the output folder.

## What is where

| Path | What it holds |
|---|---|
| `index.html` | page structure and styles |
| `js/data.js` | every project: words, order and pictures. Start here to change content |
| `js/site.js` | how the pages behave |
| `js/bubbles.js` | the soap bubbles |
| `js/spiral.js` | the turning column of work |
| `js/thread.js` | the red thread in "one idea, everywhere you meet it" |
| `js/music.js` | the music player and song names |
| `js/net.js` | switches to light files on slow connections |
| `js/sizes.js` | width and height of each picture and film |
| `m/` | project pictures and films |
| `h/` | full-screen project covers (`-p` is the phone version) |
| `b/`, `a/` | bubble pictures, soft colour backgrounds |
| `l/` | light versions for slow connections |
| `s/` | songs |

## Credits

Client work belongs to the respective clients and studios. Song voices were made with the LibriTTS voice model (CC BY 4.0). 3D uses three.js (MIT).

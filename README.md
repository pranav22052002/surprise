# For you ♥

An immersive 3D surprise page to show someone how loved they are.
Plain HTML, CSS and JavaScript. No build step, and nothing to install.

## Files to upload

```
index.html      the page
style.css       the design
script.js       the animation, plus your names, reasons and letter
music/          your song goes here (our-song.mp3)
.nojekyll       tells GitHub Pages to serve the files as they are
README.md       this guide
```

## 1. Add your song

1. Copy your song into the `music` folder.
2. Rename it to exactly **`our-song.mp3`**.
3. Optional: to start at the chorus, open `script.js` and set `musicStart: 42` (the number of seconds).

The song starts when she taps **Open your surprise**, fading in softly.
A **Music on/off** button appears at the top once the song has loaded.
If the file is missing, the page still works without music.

## 2. Personalise it

Open `script.js`. Everything is in `CONFIG` at the very top:

| Setting | What it does |
| --- | --- |
| `to` | Her name |
| `from` | How you sign the letter |
| `music` / `musicStart` | Song file and start time |
| `reasons` | Reasons shown one by one when she taps the button |
| `letter` | Paragraphs of your letter. `{name}` becomes her name |

The slide messages are in `SLIDES` just below: the headline, the line under it, the button text and the colours.

## 3. Publish on GitHub Pages (in the browser, no tools needed)

1. Sign in at github.com, click **+** (top right) and choose **New repository**.
2. Give it a name, for example `for-you`, set it to **Public**, and click **Create repository**.
3. Click **uploading an existing file**.
4. Open this folder in File Explorer, select **everything inside it** (including the `music` folder and `.nojekyll`), and drag it into the browser.
5. Click **Commit changes**.
6. Go to **Settings → Pages**. Under **Build and deployment** choose **Deploy from a branch**, pick **main** and **/ (root)**, then click **Save**.
7. After a minute or two your page is live at:

   `https://<your-username>.github.io/for-you/`

Optional: add her name to the link instead of editing the file:
`https://<your-username>.github.io/for-you/?to=Anna`

**Note:** a public repository means anyone with the link can open the page, and the files (including the song) are visible on GitHub.

## Try it before sending

Double-click `index.html` (needs internet for the 3D library).

- `index.html?skip` skips the welcome screen and the intro
- `index.html?slide=4` opens on the last slide

## Your own photos (optional)

Add transparent PNG bouquets (portrait, about 1200px tall) to an `images/` folder,
and set `image: 'images/roses.png'` on a slide in `SLIDES`.
Photos load on GitHub Pages or a local server, not when double-clicking the file.

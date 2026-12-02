# Saiteja Nampally — Portfolio

A static portfolio site written in HTML, CSS and JavaScript. It has no build step and no dependencies.

```
index.html    page content
styles.css    styling (dark theme by default, plus a light theme)
script.js     mobile menu, theme toggle, copy-email button, scroll effects
favicon.svg   browser tab icon
Saiteja_Nampally_Resume.pdf   résumé served by the "Download résumé" buttons
```

## Before deploying

- In `index.html`, replace `https://www.linkedin.com/in/your-profile` with your LinkedIn URL.
- To update the résumé, edit `resume/resume.html`, then regenerate the PDF:

  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
    --print-to-pdf=Saiteja_Nampally_Resume.pdf "file://$PWD/resume/resume.html"
  ```
- Company logos are in `assets/logos/`.

## Contact form (Web3Forms)

The contact form sends each message to your email through [Web3Forms](https://web3forms.com). It works on any host, including GitHub Pages, and also when the page is opened locally.

**One-time setup:** get an access key at web3forms.com and paste it into the `access_key` hidden input in `index.html` (replace `YOUR_ACCESS_KEY_HERE`). The key is meant to be public, so it is safe to commit.

**Reading messages:** they arrive in your inbox with the subject "New message from buildwithsai.com". Check your spam folder the first time. Spam bots are filtered by the hidden `botcheck` field.

## Motion and colour (fx.css + fx.js)

All the data-engineering animations live in `fx.css` and `fx.js`: the rainbow scroll-progress bar, the packets moving along the background grid, the click bursts, the "airflow run" panel shown when you jump to a section, sections loading in like a batch job, and the packet that runs down the pipeline to the stage you pick. Each section has its own colour (`--c1` to `--c5` at the top of `fx.css`). Visitors who turn on "reduce motion" in their system settings get the colours without the movement. To turn it all off, remove the two `fx` lines from `index.html`.

## SEO files

- `og-image.png` (1200×630) is the preview picture for LinkedIn, Slack and X.
- `robots.txt` and `sitemap.xml` point search engines at `https://buildwithsai.com/`.
- If the live address is ever different (for example `www.`), update it in the `<head>` of `index.html` (canonical, og:url, og:image, twitter:image), in `robots.txt` and in `sitemap.xml`.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

**GitHub Pages**
1. Create a repo named `<your-username>.github.io` and push these files to the `main` branch.
2. The site goes live at `https://<your-username>.github.io` within about a minute.

**Netlify (drag and drop)**
Go to https://app.netlify.com/drop and drag this folder onto the page.

**Vercel**
```bash
npx vercel --prod
```

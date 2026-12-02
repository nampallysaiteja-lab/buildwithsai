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

## Contact form (Netlify Forms)

The contact form saves every message to Netlify. It only works once the site is **hosted on Netlify**. When you open the file locally, it shows an "email me instead" fallback.

**One-time setup after your first deploy:**
1. In Netlify, open your site → **Forms** → click **Enable form detection**.
2. **Redeploy** (drag the folder onto the Deploys page again) so Netlify picks up the `contact` form.
3. Optional: to get an email for each message, go to **Site configuration → Notifications → Emails and webhooks → Add notification → Form submission notification**.

**Reading messages:** Netlify → your site → **Forms** → **contact**. Each entry shows name, email, company, reason, message and the time it was sent. Spam is filtered into a separate tab, and you can export everything as CSV.

The free plan includes 100 submissions per month.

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

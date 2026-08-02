# D&D Services — Marketing Site

Static, vanilla HTML/CSS/JS. No build step. No framework. Drop the folder on any static host and you're live.

## Files
- `index.html` — single-page site (Home, Services, About, Service Area, Contact)
- `assets/style.css` — all styling, mobile-first
- `assets/script.js` — year stamp, scroll-spy, form fallback to mailto
- `assets/` — images, favicon, etc. go here

## Local preview
Open `index.html` directly in a browser, or run a one-line server:

    # Python 3
    python -m http.server 7001

Then visit http://localhost:7001/

## Contact form
The form currently points at `https://formspree.io/f/yourFormId`, which is a placeholder.
Two ways to make it work:

1. **Formspree (recommended, free tier, no card):**
   - Sign up at https://formspree.io
   - Create a new form
   - Replace `yourFormId` in `index.html` with the ID they give you
   - Form submissions will forward to your email
   - Free tier: 50 submissions/month

2. **mailto: fallback (zero setup):**
   - If the placeholder is left in, the JS detects it and pops the user's mail client
     with the form contents pre-filled. Works without any backend.
   - Open `assets/script.js` and change `devin@example.com` to your real email
     (and Diane's if you want it sent to the main number's owner).

## Phone numbers on the site
- Main: Diane Dahl — 605-351-3612
- Direct: Devin Dahl — 605-254-6500

If those change, search-and-replace in `index.html`.

## Hosting (free until real traffic)
- **Netlify** — drag-and-drop the folder at https://app.netlify.com/drop, done
- **Vercel** — `vercel deploy` from this folder
- **Cloudflare Pages** — connect a GitHub repo, auto-deploy on push
- **GitHub Pages** — free if you put it in a repo
- Any web host — just upload the files

Custom domain (`ddservices.com` or whatever) is a separate purchase; you point it at the host via DNS.

## Editing copy
Everything visible is in `index.html`. Plain English, no Markdown, no templating.
Open in any text editor (Notepad, VS Code, even WordPad) and edit. Save. Refresh.

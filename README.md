# 3D Portfolio Generator

![Tests](https://github.com/shibilmanshad/3d-portfolio-generator/actions/workflows/test.yml/badge.svg)

**Live demo:** https://shibilmanshad.github.io/3d-portfolio-generator/ (works after GitHub Pages is enabled)

3D Portfolio Generator is a modern, browser-based portfolio builder that generates responsive, interactive 3D personal websites. It uses standard HTML, CSS, and JavaScript with no build step, dependencies, backend, API keys, or external assets.

## Who is this for, and why use it?

Want a portfolio online but don't want to build one from scratch? Fill in your details, add a photo and your projects, pick a theme and export a finished page.

**It's for:**
- **Students and freshers** who need something to share with job applications.
- **Developers, designers and data professionals** who want their skills and projects on one page.
- **Freelancers** who need a simple page to send to clients.
- **Beginners in web development** who want a small, readable project to learn from.

**Why it's useful:**
- No sign-up, backend or installation needed to use the live demo.
- Your details stay in your browser until you export or publish them.
- You get a single HTML file that you own and can host anywhere.
- It adapts to desktop and mobile screens.

**What it isn't:**
It creates a single-page portfolio from one template with four color themes. It has no blog, project image gallery, contact form or drag-and-drop design. If you need those, a full website builder will suit you better.

## Features

- Live desktop and mobile portfolio preview
- Editable personal details, bio, skills, contact details, and website
- Add, edit, and remove up to 20 projects
- Profile photo upload, cropped to a square in your browser
- Four curated color themes
- CSS 3D cube, animated geometry, and interactive project-card tilt
- Reduced-motion support and optional motion toggle
- Automatic local browser saving (where browser storage is available)
- JSON import/export for editable project backups
- Self-contained HTML export that works without the generator or an internet connection

## Project structure

```text
3d-portfolio-generator/
├── index.html       # Editor interface
├── styles.css       # Responsive editor styling
├── portfolio.js     # Data model and standalone portfolio renderer
├── app.js           # Editor, persistence, import, and export logic
├── test.js          # Automated generator/data tests
├── README.md
├── LICENSE
└── .gitignore
```

## Run locally

1. Clone or download this repository.
2. Open a terminal inside the project folder.
3. Start a local server (Python 3):

   ```bash
   python -m http.server 8080
   ```

   On Windows, try `py -m http.server 8080`. On macOS/Linux, use `python3 -m http.server 8080` if necessary.

4. Open [http://localhost:8080](http://localhost:8080).

You can also open `index.html` directly in a browser. A local server is recommended for more predictable local storage behavior. Use a recent Chrome, Edge, Firefox, or Safari for modern CSS support.

## How to use

1. Edit your details under **Profile**, and add a photo if you like (it is cropped from the centre).
2. Add your work under **Projects**; add optional project links (`github.com/you/repo` works too).
3. Choose a theme and motion setting under **Style**.
4. Switch between desktop and mobile preview.
5. Click **Save project** to download an editable JSON backup. Use **Import** to restore it; importing replaces the current project after confirmation.
6. Click **Export HTML** to download your complete, standalone portfolio.
7. Open the exported HTML or upload it to any static hosting service.

All input is kept in your browser unless you explicitly export or publish it. Browser storage can be cleared and differs by origin and browser profile, so save JSON backups. The example content is fictional. Replace it before publication. The exported portfolio includes any personal information you enter, so review it before publishing.

## Run tests

Requires Node.js 18 or later. There are no npm packages to install:

```bash
node --test test.js
```

## Publish the generator on GitHub

Create an empty repository named `3d-portfolio-generator` on GitHub, then run:

```bash
git init
git add .
git commit -m "Initial release"
git branch -M main
git remote add origin https://github.com/shibilmanshad/3d-portfolio-generator.git
git push -u origin main
```

Authenticate when Git requests it.

To host the generator on GitHub Pages, open the repository's **Settings → Pages**, choose deployment from a branch, select `main` and `/(root)`, then save. Once the deployment succeeds, the site will be available at the Pages address shown by GitHub.

## Publish a generated portfolio instead

Export an HTML portfolio, rename that file to `index.html`, and upload it to a separate static website repository. Enable GitHub Pages for that repository in the same way. The generated portfolio does not need any of the generator's source files.

## Implementation notes

The 3D experience uses CSS transforms and perspective rather than WebGL or a 3D model engine. The portfolio is a designed single-page template, not a drag-and-drop 3D scene editor. The email button uses the visitor's configured mail application; there is no server-side contact form.

## License

MIT. See [LICENSE](LICENSE).




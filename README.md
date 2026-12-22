# globallaunchbase-site

Static site for **globallaunchbase.com**, hosted on Netlify (project `globallaunchbase`).
No build step: the HTML in this repository is what visitors get.

## What is where
| File | Page |
|---|---|
| `index.html` | Home |
| `programmes.html` | India programmes for accelerators, agencies and clusters |
| `companies.html` | For companies entering India |
| `testbed.html` | Aré Guḍi farm pilots |
| `results.html` | Programmes and companies we have worked with |
| `resources/index.html` | Insights: chosen articles by theme, then every article by year |
| `resources/<name>.html` | One file per article |
| `about.html`, `contact.html`, `privacy.html`, `404.html` | |
| `site.css` | One stylesheet for everything. Sizes and colours are at the top |
| `site.js` | Phone menu, cookie choice, contact form |
| `fonts/` | Anek, open-source (see `fonts/OFL.txt`) |
| `images/site/` | Page pictures. `images/blog/` holds the article pictures |
| `_redirects` | Old addresses and where they went |

Links leave out `.html` (`/about`, `/resources/name`).

## Publish
Every push to `main` goes live. Work on a branch and open a pull request first: Netlify
builds a private preview at `deploy-preview-<number>--globallaunchbase.netlify.app`.
To undo a release, open Netlify, Deploys, pick the previous one and choose "Publish deploy".

## Add an article
1. Copy the newest file in `resources/` and give it the new name (this becomes the address).
2. Change the title, description, canonical, `og:`, `article:published_time` and structured-data
   (`application/ld+json`) lines in the head, then the heading, the author, the date and the text inside
   `<div class="prose">`. The description is one full sentence of up to 155 characters.
   Sections are `<h2>`, points below them `<h3>`; the title is not repeated in the text.
3. Put pictures in `images/blog/`. Give each one `alt`, `width` and `height`. A photo that only decorates gets
   `alt=""`. Use only pictures GLB made or may use.
   A chart is not a picture: copy a `<figure class="chart">` block from
   `resources/india-is-not-one-agritech-market-what-international-companies-need-to-know.html`.
   `--v` is the length of a bar in per cent of the longest one. Name a source that readers can look up.
4. In `resources/index.html`, add a line at the top of the right year under "All articles", and change
   the number of articles (it also appears in that page's intro and description, and on the home page).
5. On the home page, "Latest insights" shows the three newest. `resources/index.html` opens with the newest one.
6. Add the address to `sitemap.xml`.

## Contact form
`contact.html` posts to `/api/contact` in the `glb-readiness-platform` repository (Vercel), which emails the
enquiry to GLB. Who gets it is set there. If sending fails, the page offers the visitor a ready-made email.
`/contact#company` and `/contact#india` open the form with that choice made.

## Colours
Only the Global Launch Base navy and green, in the steps listed at the top of `site.css`, plus white.
Solid green (`#3E7559`, white lettering) always means India, or what GLB brings. White is the client's side.
The name boards (Aré Guḍi, Noida, Bengaluru) follow the same rule. Buttons are the logo's navy (`#2E4259`),
or light green (`#A8C4B5`) on the navy footer.

The Indian-script fonts only hold the words now on the site. A new word in one of those scripts needs a new font
file, under a new file name, because browsers keep the old one for a year.

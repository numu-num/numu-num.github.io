# numnum's personal site

A static site (plain HTML, CSS and JavaScript, no build step), hosted on GitHub Pages at
https://numnum.dev (custom domain, see the CNAME file) once the repository is public.

## Files

| File | What it is |
| --- | --- |
| `content.js` | **All the text on the page**: projects, 3D pieces, diary, sources, beliefs. This is the file you edit most. |
| `index.html` | Page structure: the hero, section headings and nav. |
| `css/style.css` | The look. The theme colours are the first lines (`--bg`, `--acc`, `--h2`, `--h3`); every shade is derived from them. |
| `js/main.js` | Renders `content.js` and runs the interactions (video morph, 3D filters, linked-list diary). |
| `media/` | Public images (icons). Nothing from the games or 3D work. |
| `vault/` | The locked content, encrypted. See "Hidden content". |
| `js/vault.js` | The password box: decrypts `vault/` in the visitor's browser once the right password is typed. |
| `robots.txt` | Tells AI crawlers to stay away. |

## Common edits

**New diary entry:** in `content.js`, add a line at the *top* of `diary` (it's a linked list, so the newest entry is the head):

```js
{ date: "2026-12-20", title: "My title", text: "What happened." },
```

**Gradient keyword:** wrap words in `<span class="kw">...</span>` (or `class="kw b"` for the other direction).

## Hidden content

The names, details and media of the project and 3D pieces are not readable without the password. The site shows blurred "Hidden" boxes and a password
field instead, and `vault/` only holds encrypted (scrambled) files with random names.

To change the locked content, edit the private `private/` folder (`private/secret.json` + `private/media/`, which
`.gitignore` keeps out of git), run `node tools/lock.mjs`, type the password, and commit the new `vault/` folder.
Each item in `secret.json` adds details to the item with the same `id` in `content.js`.
Never write names or details of the project in this repository, commit messages or pull requests.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000.

## Going live

1. Settings → General → Danger zone → Change visibility → Public.
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the site is at https://numnum.dev.

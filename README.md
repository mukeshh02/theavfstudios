# AVF Studios — Website

Main static/PHP website for **AVF Studios** (Creative Production, Durg, Chhattisgarh).

## Local Preview (Node.js)

```bash
npm start
# or
node serve.cjs
```

Open `http://localhost:8080/` (set `PORT` env var to use a different port).  
The Node preview serves static files and uses the email-client fallback for contact submissions.

## Running with PHP (Contact Form Support)

```powershell
$env:CONTACT_EMAIL = 'your-address@example.com'
php -S localhost:8080 -t .
```

Configure PHP mail delivery on your production host for server-side contact submissions via `enviar.php`.

## Project Structure

- `index.html` — Live homepage
- `trabajos.html` — Work / portfolio catalogue
- `aviso-legal.html`, `privacidad.html`, `cookies.html` — Legal pages
- `css/`, `js/`, `fonts/`, `assets/` — Styles, scripts, fonts, and media
- `enviar.php` — Server-side contact form handler
- `serve.cjs` — Local Node.js static preview server
- `AVF-AUDIT.md` — Pre-launch audit & checklist

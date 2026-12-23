# Ángel Luis portfolio — local copy

The HTML pages, styles, JavaScript, fonts, images and videos were copied from https://angelluiscreator.com/. The original page text and visual assets are retained.

Run with PHP installed:

    $env:CONTACT_EMAIL = 'your-address@example.com'
    php -S localhost:8080 -t .

Open http://localhost:8080/. Configure PHP mail delivery on your host for contact submissions. Without a configured recipient or working mail, the existing JavaScript falls back to opening the visitor's email client.

The original server-side contact implementation is unavailable. The local PHP handler is a replacement. External social links remain unchanged.

For a static preview with Node.js, run:

    node serve.cjs

Open http://localhost:8080/. The static preview uses the email-client fallback for contact. Use PHP for server-side mail.

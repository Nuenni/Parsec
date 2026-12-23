export interface EmailLayout {
  html: string;
  css: string;
}

// Parsec's layout, modelled on Plane's email templates: a dark header with the logo, a
// white card with the content, button and fallback link, and a footer. Fork deviation, see
// FORK.md. God can still replace it in God mode › Email.
const DEFAULT_HTML = `<!doctype html>
<html lang="{lang}" dir="{dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{subject}</title>
</head>
<body class="page">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="wrap">
    <tr><td align="center">
      <table role="presentation" width="620" cellpadding="0" cellspacing="0" class="card" dir="{dir}">
        <tr><td class="header">
          <img src="{logo_url}" alt="{site_name}" width="139">
        </td></tr>
        <tr><td class="content">
          {content}
          {button}
        </td></tr>
        <tr><td class="footer">
          Sent by {site_name}, a fork of It's a Plan run by NAFDO. {site_url}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const DEFAULT_CSS = `.page {
  margin: 0;
  background: #f9f9f9;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  color: #474747;
}
.wrap { padding: 40px 16px; }
.card {
  width: 100%;
  max-width: 620px;
  background: #ffffff;
}
.header {
  padding: 24px;
  background: #0b1120;
  text-align: center;
}
.header img { display: block; margin: 0 auto; height: auto; }
.content {
  padding: 32px 40px 8px;
  color: #474747;
  font-size: 16px;
  line-height: 1.5;
}
.content p, .content ul, .content ol { margin: 0 0 16px; }
.content h1 { margin: 0 0 12px; font-size: 22px; line-height: 1.35; font-weight: 600; color: #111111; }
.content h2 { margin: 0 0 12px; font-size: 18px; line-height: 1.35; font-weight: 600; color: #111111; }
.content blockquote {
  margin: 0 0 16px;
  padding-inline-start: 12px;
  border-inline-start: 3px solid #e9e9e9;
  color: #5f5e5e;
}
.button {
  display: inline-block;
  padding: 10px 20px;
  border: 1px solid #374151;
  border-radius: 6px;
  background: #111827;
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
}
.link {
  color: #5f5e5e;
  font-size: 13px;
  line-height: 1.6;
  word-break: break-all;
}
.link a {
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  color: #474747;
}
.footer {
  padding: 16px 40px 24px;
  border-top: 1px solid #e9e9e9;
  color: #979797;
  font-size: 12px;
  line-height: 1.6;
}`;

export const DEFAULT_EMAIL_LAYOUT: EmailLayout = { html: DEFAULT_HTML, css: DEFAULT_CSS };

export const LAYOUT_PLACEHOLDERS = [
  { name: 'content', required: true },
  { name: 'button', required: true },
  { name: 'subject', required: false },
  { name: 'lang', required: false },
  { name: 'dir', required: false },
  { name: 'site_name', required: false },
  { name: 'site_url', required: false },
  { name: 'logo_url', required: false },
];

export function missingLayoutPlaceholders(html: string): string[] {
  return LAYOUT_PLACEHOLDERS.filter((p) => p.required && !html.includes(`{${p.name}}`)).map(
    (p) => p.name,
  );
}

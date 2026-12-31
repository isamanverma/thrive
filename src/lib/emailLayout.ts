const DEFAULT_APP_URL = "http://localhost:3000";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function singleLine(value: string): string {
  return value.replace(/[\r\n\t\u2028\u2029]+/g, " ").trim();
}

export function getAppUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_APP_URL;
  let normalized = raw.replace(/\/+$/, "");
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      normalized = DEFAULT_APP_URL;
    }
  } catch {
    normalized = DEFAULT_APP_URL;
  }
  return normalized;
}

export function appLink(path: string): string {
  return `${getAppUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function assetUrl(path: string): string {
  return `${getAppUrl()}/email/${path}`;
}

export function greeting(name?: string | null): string {
  const trimmed = name?.trim();
  return trimmed ? `Hi ${escapeHtml(trimmed)},` : "Hi there,";
}

// Palette: warm paper sheet on sand canvas, ink #1c1917, burnt-orange accent #c2410c.
const MASCOTS = {
  sayingHello: { file: "saying-hello.png", width: 176, height: 200 },
  jugglingVegetables: {
    file: "juggling-vegetables.png",
    width: 200,
    height: 195,
  },
  lovingAvocado: { file: "loving-avocado.png", width: 154, height: 180 },
  runningHappy: { file: "running-happy.png", width: 186, height: 200 },
  thumbsUp: { file: "thumbs-up.png", width: 164, height: 180 },
  relaxingCoffee: { file: "relaxing-coffee.png", width: 193, height: 200 },
  showingPlan: { file: "showing-plan.png", width: 188, height: 200 },
  cooking: { file: "cooking.png", width: 146, height: 200 },
  lookingAtFridge: { file: "looking-at-fridge.png", width: 167, height: 180 },
  scanningPhone: { file: "scanning-phone.png", width: 159, height: 200 },
  thinking: { file: "thinking.png", width: 141, height: 200 },
  meditating: { file: "meditating.png", width: 188, height: 200 },
} as const;
export type MascotKey = keyof typeof MASCOTS;

export function renderMascot(key: MascotKey, displayWidth: number): string {
  const mascot = MASCOTS[key];
  const height = Math.round((displayWidth * mascot.height) / mascot.width);
  return `<img src="${escapeHtml(assetUrl(`mascots/${mascot.file}`))}" width="${displayWidth}" height="${height}" alt="" style="display:inline-block;vertical-align:bottom;width:100%;max-width:${displayWidth}px;height:auto;border:0;outline:none;text-decoration:none;" />`;
}

export function renderDocument(input: {
  preheader: string;
  title: string;
  rowsHtml: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${escapeHtml(input.title)}</title>
    <style>
      @media (max-width: 520px) {
        .outer { padding: 0 !important; }
        .px { padding-left: 22px !important; padding-right: 22px !important; }
        .h1 { font-size: 31px !important; line-height: 1.1 !important; }
        .big { font-size: 34px !important; }
        .stack { display: block !important; width: 100% !important; padding-left: 0 !important; padding-right: 0 !important; }
        .stack-right { text-align: left !important; padding-top: 18px !important; padding-left: 0 !important; }
        .feature-gap { padding-top: 22px !important; padding-left: 0 !important; border-left: 0 !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f2e9db;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1c1917;-webkit-text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(input.preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2e9db" style="background-color:#f2e9db;">
      <tr>
        <td align="center" class="outer" style="padding:28px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fdf9f2" style="width:100%;max-width:600px;background-color:#fdf9f2;">
            ${input.rowsHtml}
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderHeader(eyebrow: string, meta?: string): string {
  const logoUrl = escapeHtml(assetUrl("logo.png"));
  return `<tr>
    <td class="px" style="padding:26px 40px 18px;border-bottom:1px solid #e8ddcc;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td align="left" style="vertical-align:middle;font-size:20px;font-weight:800;letter-spacing:-0.04em;line-height:1;color:#1c1917;">
            <img src="${logoUrl}" width="30" height="30" alt="" style="display:inline-block;width:30px;height:30px;border:0;vertical-align:middle;margin-right:9px;" />
            <span style="vertical-align:middle;">Thrive<span style="color:#c2410c;">.</span></span>
          </td>
          <td align="right" style="vertical-align:middle;text-align:right;">
            <div style="font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;line-height:1.4;color:#9a3412;">${escapeHtml(eyebrow)}</div>
            ${meta ? `<div style="margin-top:2px;font-size:11px;line-height:1.5;color:#6b6358;">${escapeHtml(meta)}</div>` : ""}
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

export function renderHero(input: {
  greetingHtml?: string;
  eyebrow?: string;
  title: string;
  leadHtml?: string;
  mascot: MascotKey;
  mascotWidth?: number;
}): string {
  return `<tr>
    <td class="px" style="padding:34px 40px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td class="stack" width="58%" valign="middle" style="width:58%;vertical-align:middle;">
            ${input.greetingHtml ? `<p style="margin:0 0 14px;font-size:15px;line-height:1.5;color:#6b6358;">${input.greetingHtml}</p>` : ""}
            ${input.eyebrow ? `<div style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#9a3412;">${escapeHtml(input.eyebrow)}</div>` : ""}
            <h1 class="h1" style="margin:0;font-size:38px;line-height:1.08;letter-spacing:-0.035em;font-weight:800;color:#1c1917;">${escapeHtml(input.title)}</h1>
            ${input.leadHtml ? `<div style="margin-top:14px;font-size:16px;line-height:1.55;color:#44403c;">${input.leadHtml}</div>` : ""}
          </td>
          <td class="stack stack-right" width="42%" align="right" valign="bottom" style="width:42%;vertical-align:bottom;text-align:right;padding-left:12px;font-size:0;line-height:0;">
            ${renderMascot(input.mascot, input.mascotWidth ?? 170)}
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

export function renderParagraph(html: string): string {
  return `<tr>
    <td class="px" style="padding:20px 40px 0;">
      <p style="margin:0;font-size:16px;line-height:1.65;color:#44403c;">${html}</p>
    </td>
  </tr>`;
}

export function renderRule(): string {
  return `<tr>
    <td class="px" style="padding:28px 40px 0;">
      <div style="height:0;border-top:1px solid #e8ddcc;font-size:0;line-height:0;">&nbsp;</div>
    </td>
  </tr>`;
}

export function renderAccentBand(
  mascot: MascotKey,
  title: string,
  body: string,
): string {
  return `<tr>
    <td class="px" style="padding:20px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td width="96" valign="middle" style="width:96px;vertical-align:middle;text-align:left;font-size:0;line-height:0;">${renderMascot(mascot, 88)}</td>
          <td valign="middle" style="vertical-align:middle;padding-left:18px;">
            <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;line-height:1.35;color:#1c1917;">${escapeHtml(title)}</div>
            <div style="margin-top:4px;font-size:14px;line-height:1.55;color:#5f574c;">${escapeHtml(body)}</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

export function renderWelcomeFeatures(): string {
  return `<tr>
    <td class="px" style="padding:20px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td class="stack" width="50%" valign="top" style="width:50%;vertical-align:top;padding-right:18px;">
            <div style="margin-bottom:12px;font-size:0;line-height:0;">${renderMascot("jugglingVegetables", 112)}</div>
            <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;color:#1c1917;">Say it like it is</div>
            <div style="margin-top:4px;font-size:14px;line-height:1.55;color:#5f574c;">“Two eggs on toast and a flat white.” No forms, no food database.</div>
          </td>
          <td class="stack feature-gap" width="50%" valign="top" style="width:50%;vertical-align:top;padding-left:18px;border-left:1px solid #e8ddcc;">
            <div style="margin-bottom:12px;font-size:0;line-height:0;">${renderMascot("lovingAvocado", 94)}</div>
            <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;color:#1c1917;">Plan or just log</div>
            <div style="margin-top:4px;font-size:14px;line-height:1.55;color:#5f574c;">Fill the week board ahead, or catch up on today. Same board either way.</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

export function renderCta(input: {
  label: string;
  path: string;
  secondaryLabel?: string;
  secondaryPath?: string;
}): string {
  const href = escapeHtml(appLink(input.path));
  const secondaryHref =
    input.secondaryLabel && input.secondaryPath
      ? escapeHtml(appLink(input.secondaryPath))
      : null;
  const secondaryRow =
    secondaryHref && input.secondaryLabel
      ? `<tr><td style="padding-top:14px;"><a href="${secondaryHref}" style="font-size:14px;font-weight:600;color:#1c1917;text-decoration:underline;">${escapeHtml(input.secondaryLabel)}</a></td></tr>`
      : "";
  return `<tr>
    <td class="px" style="padding:30px 40px 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td bgcolor="#c2410c" style="border-radius:999px;background-color:#c2410c;">
            <a href="${href}" style="display:inline-block;padding:14px 26px;border-radius:999px;font-size:15px;font-weight:700;line-height:1;letter-spacing:-0.01em;color:#ffffff;text-decoration:none;">${escapeHtml(input.label)}</a>
          </td>
        </tr>
        ${secondaryRow}
      </table>
    </td>
  </tr>`;
}

export function renderFooter(footerNote: string): string {
  const settingsUrl = escapeHtml(appLink("/dashboard/settings"));
  return `<tr>
    <td class="px" style="padding:34px 40px 0;">
      <div style="height:0;border-top:1px solid #e8ddcc;font-size:0;line-height:0;">&nbsp;</div>
    </td>
  </tr>
  <tr>
    <td class="px" style="padding:18px 40px 30px;">
      <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#6b6358;">${escapeHtml(footerNote)}</p>
      <p style="margin:0;font-size:12px;line-height:1.6;">
        <a href="${settingsUrl}" style="color:#1c1917;font-weight:600;text-decoration:underline;">Manage email preferences</a>
      </p>
    </td>
  </tr>`;
}

export interface RenderedEmail {
  subject: string;
  html: string;
}

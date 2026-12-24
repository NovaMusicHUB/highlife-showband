// Contact form for highlifeshowband.ro (DigitalOcean Functions, no dependencies).

const EVENT_TYPE_LABELS = {
  nunta: "Nuntă",
  botez: "Botez",
  corporate: "Eveniment Corporate",
  petrecere: "Petrecere Privată",
  gala: "Gală & Seri de Premii",
  lansare: "Lansare de Produs",
  altul: "Altul",
};

// An unset variable can arrive empty or as the literal "${NAME}" placeholder.
function env(name, fallback = "") {
  const value = (process.env[name] || "").trim();
  return value && !value.startsWith("${") ? value : fallback;
}

function reply(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body,
  };
}

function text(value) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim().slice(0, 5000)
    : "";
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function main(event) {
  const method = (event.http && event.http.method) || "POST";
  if (method.toUpperCase() !== "POST") {
    return reply(405, { error: "Metodă nepermisă." });
  }

  const name = text(event.name);
  const email = text(event.email);
  const phone = text(event.phone);
  const eventType = text(event.eventType);

  if (!name || !email || !phone) {
    return reply(400, { error: "Numele, email-ul și telefonul sunt obligatorii." });
  }
  if (event.gdprConsent !== true) {
    return reply(400, { error: "Este necesar acordul pentru prelucrarea datelor." });
  }

  const apiKey = env("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set - contact form email was not sent.");
    return reply(500, { error: "Serviciul de email nu este configurat momentan." });
  }

  const label = Object.hasOwn(EVENT_TYPE_LABELS, eventType)
    ? EVENT_TYPE_LABELS[eventType]
    : eventType || "—";
  const rows = [
    ["Nume", name],
    ["Email", email],
    ["Telefon", phone],
    ["Tip eveniment", label],
    ["Data evenimentului", text(event.date) || "—"],
    ["Nr. invitați", text(event.guests) || "—"],
  ];
  const html = `
    <div style="font-family: sans-serif; color: #191919; line-height: 1.6;">
      <h2 style="margin-bottom: 16px;">Cerere nouă de pe highlifeshowband.ro</h2>
      <table cellpadding="6" style="border-collapse: collapse;">
        ${rows
          .map(
            ([k, v]) => `
          <tr>
            <td style="font-weight: 600; vertical-align: top;">${escapeHtml(k)}:</td>
            <td>${escapeHtml(v)}</td>
          </tr>`,
          )
          .join("")}
      </table>
      <p style="font-weight: 600; margin-top: 20px; margin-bottom: 4px;">Mesaj:</p>
      <p style="white-space: pre-wrap;">${escapeHtml(text(event.message) || "—")}</p>
    </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env("CONTACT_FROM_EMAIL", "Highlife Showband <onboarding@resend.dev>"),
        to: env("CONTACT_TO_EMAIL", "contact@highlifeshowband.ro"),
        reply_to: email,
        subject: `Cerere nouă — ${name} (${label})`.replace(/[\r\n]+/g, " "),
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("Resend error:", res.status, (await res.text()).slice(0, 300));
      return reply(502, { error: "Nu am putut trimite mesajul. Încearcă din nou." });
    }
    return reply(200, { ok: true });
  } catch (err) {
    console.error("Contact form send failed:", err && err.message);
    return reply(500, { error: "Nu am putut trimite mesajul. Încearcă din nou." });
  }
}

exports.main = main;

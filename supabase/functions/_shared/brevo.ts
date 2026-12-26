const BREVO = "https://api.brevo.com/v3";

// Sends a transactional email through Brevo. Throws on failure so the caller can log it.
export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  tags?: string[];
}) {
  const key = Deno.env.get("BREVO_API_KEY");
  if (!key) throw new Error("BREVO_API_KEY is not set");
  const res = await fetch(`${BREVO}/smtp/email`, {
    method: "POST",
    headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Éditions Célestes", email: "commandes@editionscelestes.com" },
      replyTo: { email: "contact@editionscelestes.com" },
      to: [{ email: opts.to }],
      subject: opts.subject,
      htmlContent: opts.html,
      tags: opts.tags ?? [],
    }),
  });
  if (!res.ok) throw new Error(`Brevo send failed: ${res.status} ${await res.text()}`);
  return res.json() as Promise<{ messageId: string }>;
}

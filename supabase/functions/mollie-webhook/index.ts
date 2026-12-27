import { admin } from "../_shared/db.ts";
import { getPayment } from "../_shared/mollie.ts";
import { sendEmail } from "../_shared/brevo.ts";

// Mollie posts form data: id=tr_... . Always answer 200 so Mollie stops retrying.
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const id = (await req.formData()).get("id")?.toString();
  if (!id) return new Response("ok");

  const payment = await getPayment(id); // the source of truth, not the webhook body
  if (payment.status !== "paid") return new Response("ok");

  // Only move forward once: a repeated webhook must not re-run the transition.
  const { data: updated } = await admin
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("mollie_payment_id", id)
    .eq("status", "pending")
    .select("id, email, total_cents")
    .maybeSingle();

  if (updated?.email) {
    const total = ((updated.total_cents ?? 0) / 100).toFixed(2);
    try {
      await sendEmail({
        to: updated.email,
        subject: "Votre commande est confirmée",
        tags: ["order-confirmation"],
        html: `<p>Merci pour votre commande.</p>
<p>Référence : ${updated.id}<br>Montant payé : ${total} €</p>
<p>Nous vous préviendrons dès l'envoi de votre livre.</p>`,
      });
    } catch (err) {
      // Payment is already recorded; a failed email must not make Mollie retry.
      console.error("confirmation email failed", updated.id, err);
    }
  }

  // TODO: create the Lulu print job once the PDFs are in Storage.
  return new Response("ok");
});

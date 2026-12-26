const MOLLIE = "https://api.mollie.com/v2";

function key(): string {
  const k = Deno.env.get("MOLLIE_API_KEY");
  if (!k) throw new Error("MOLLIE_API_KEY is not set");
  return k;
}

// Creates a payment and returns the hosted checkout URL.
export async function createPayment(opts: {
  amountCents: number;
  description: string;
  redirectUrl: string;
  webhookUrl: string;
  orderId: string;
}) {
  const res = await fetch(`${MOLLIE}/payments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: { currency: "EUR", value: (opts.amountCents / 100).toFixed(2) },
      description: opts.description.slice(0, 255),
      redirectUrl: opts.redirectUrl,
      webhookUrl: opts.webhookUrl,
      metadata: { order_id: opts.orderId },
    }),
  });
  if (!res.ok) throw new Error(`Mollie create payment failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  return { id: body.id as string, checkoutUrl: body._links.checkout.href as string };
}

// Webhooks only carry the payment id: always fetch the status from Mollie.
export async function getPayment(id: string) {
  const res = await fetch(`${MOLLIE}/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${key()}` },
  });
  if (!res.ok) throw new Error(`Mollie get payment failed: ${res.status}`);
  return res.json() as Promise<{ id: string; status: string; metadata?: { order_id?: string } }>;
}

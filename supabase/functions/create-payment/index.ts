import { admin } from "../_shared/db.ts";
import { createPayment } from "../_shared/mollie.ts";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("PUBLIC_SITE_URL") ?? "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const { order_id } = await req.json().catch(() => ({}));
  if (typeof order_id !== "string" || !/^[0-9a-f-]{36}$/i.test(order_id)) {
    return json({ error: "invalid order_id" }, 400);
  }

  const { data: order } = await admin.from("orders").select("id,status").eq("id", order_id).single();
  if (!order || order.status !== "draft") return json({ error: "order not payable" }, 409);

  // Total is computed here from product prices, never taken from the client.
  const { data: items, error } = await admin
    .from("order_items")
    .select("quantity, products(name, price_cents)")
    .eq("order_id", order_id);
  if (error || !items?.length) return json({ error: "order has no items" }, 400);

  const amountCents = items.reduce((sum, i: any) => sum + i.products.price_cents * i.quantity, 0);
  const description = items.map((i: any) => `${i.quantity} x ${i.products.name}`).join(", ");
  const site = Deno.env.get("PUBLIC_SITE_URL");
  if (!site) return json({ error: "PUBLIC_SITE_URL is not set" }, 500);

  const payment = await createPayment({
    amountCents,
    description,
    orderId: order_id,
    redirectUrl: `${site}/checkout/merci?order=${order_id}`,
    webhookUrl: `${Deno.env.get("SUPABASE_URL")}/functions/v1/mollie-webhook`,
  });

  await admin
    .from("orders")
    .update({ status: "pending", mollie_payment_id: payment.id, total_cents: amountCents })
    .eq("id", order_id);

  return json({ checkout_url: payment.checkoutUrl });
});

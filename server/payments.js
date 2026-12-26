/** Charges the customer of an order, and returns the charge's id. */
export async function charge(order, amount) {
  const response = await fetch(process.env.PAYMENTS_URL + "/charges", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": order },
    body: JSON.stringify({ order, amount, currency: "eur" }),
  });
  if (!response.ok) throw new Error("the payment failed: " + response.status);
  return (await response.json()).id;
}

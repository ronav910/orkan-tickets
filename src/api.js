const patience = 8000; // milliseconds

async function request(path, options) {
  const response = await fetch("/api" + path, { ...options, signal: AbortSignal.timeout(patience) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.error ?? "The hall doesn't answer right now. Please try again."), { answered: true });
  return body;
}

export const load = (path) => request(path);

/** Buys the tickets. If there is no answer, it asks once more for the same order. */
export async function buy(order) {
  const options = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) };
  try {
    return await request("/orders", options);
  } catch (error) {
    if (error.answered) throw error;
    return request("/orders", options).catch((again) => {
      throw again.answered ? again : new Error("We got no answer. Check your connection and try again.");
    });
  }
}

export function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export const day = (date, options) => new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
export const euros = (amount) => `€${amount}`;

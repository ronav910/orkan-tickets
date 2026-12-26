import pg from "pg";

export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
db.on("error", (error) => console.error("database connection lost:", error.message));

/** Runs work inside one transaction: either all of it is saved, or nothing. */
export async function transaction(work) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    client.release();
    return result;
  } catch (error) {
    client.release(error); // closes the connection, which also undoes the transaction
    throw error;
  }
}

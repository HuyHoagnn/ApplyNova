import type { PoolConnection } from "mysql2/promise";
import { pool } from "../config/db";

export async function inTransaction<T>(work: (client: PoolConnection) => Promise<T>): Promise<T> {
  const client = await pool.getConnection();
  try {
    await client.beginTransaction();
    const result = await work(client);
    await client.commit();
    return result;
  } catch (error) {
    await client.rollback();
    throw error;
  } finally {
    client.release();
  }
}

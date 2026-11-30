import mongoose from "mongoose";
const g = global as any;
const cache = g._mongo || (g._mongo = { conn: null, promise: null });
export async function db() {
  if (cache.conn) return cache.conn;
  cache.promise ||= mongoose.connect(process.env.MONGODB_URI!);
  cache.conn = await cache.promise;
  return cache.conn;
}

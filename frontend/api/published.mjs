import { snapshotForVisitors } from "../scripts/public-data.mjs";

// Only public data. Never forward cookies, query parameters or inbound headers.
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const snapshot = await snapshotForVisitors();
  if (!snapshot?.config || !snapshot?.catalogue) return res.status(503).end();
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=120, stale-while-revalidate=82800");
  return res.status(200).json(snapshot);
}

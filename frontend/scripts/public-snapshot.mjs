import { writeFile } from "node:fs/promises";
import { snapshotForVisitors } from "./public-data.mjs";
const snapshot = await snapshotForVisitors();
if (snapshot) await writeFile("dist/published.json",JSON.stringify(snapshot));

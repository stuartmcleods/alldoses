// The whole dataset in one call: what the DoseDue app caches offline.
import { getData } from "@/lib/data";
import { json } from "@/lib/api";
export const dynamic = "force-static";
export const revalidate = 3600;
export async function GET() { return json({ version: 1, generatedAt: new Date().toISOString(), ...(await getData()) }); }

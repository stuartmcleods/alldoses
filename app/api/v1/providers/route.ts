import { getData } from "@/lib/data";
import { json } from "@/lib/api";
export const dynamic = "force-static";
export const revalidate = 3600;
export async function GET() { return json({ providers: (await getData()).providers }); }

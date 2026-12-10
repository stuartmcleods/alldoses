import { notFound } from "next/navigation";
import { getData } from "@/lib/data";

export async function generateStaticParams() {
  return (await getData()).countries.filter((c) => c.live).map((c) => ({ country: c.code }));
}
export const dynamicParams = false;
// Rebuild pages at most hourly so Supabase price changes show without a redeploy.
export const revalidate = 3600;

export default async function CountryLayout({ children, params }: { children: React.ReactNode; params: Promise<{ country: string }> }) {
  const { country } = await params;
  const c = (await getData()).countries.find((x) => x.code === country && x.live);
  if (!c) notFound();
  return children;
}

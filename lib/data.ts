import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import type { Dataset } from "./types";
import countries from "@/data/countries.json";
import products from "@/data/products.json";
import providers from "@/data/providers.json";
import prices from "@/data/prices.json";
import offers from "@/data/offers.json";

const seed = { countries, products, providers, prices, offers } as unknown as Dataset;

/**
 * One place to read the dataset. With SUPABASE_URL and SUPABASE_ANON_KEY set it
 * reads the shared Supabase database (the same one the DoseDue app uses);
 * otherwise it falls back to the JSON seed in /data.
 */
export const getData = cache(async (): Promise<Dataset> => {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return seed;
  try {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await sb.from("dataset_v1").select("payload").single();
    if (error || !data) throw error;
    return data.payload as Dataset;
  } catch (e) {
    console.error("Supabase read failed, using seed data", e);
    return seed;
  }
});

export async function getProductBySlug(slug: string) {
  return (await getData()).products.find((p) => p.urlSlug === slug);
}
export async function lastChecked() {
  const d = await getData();
  return d.prices.map((p) => p.checkedAt).sort().at(-1) ?? "";
}

import type { Dataset, Product } from "./types";
import { cheapestLadder, courseCost, pricesFor, stats } from "./pricing";
import { money } from "./format";

/** Data-driven FAQ: every answer is built from the current prices. */
export function productFaq(d: Dataset, p: Product): { q: string; a: string }[] {
  const name = p.category === "trt" ? "TRT" : p.brand;
  const pv = (id: string) => d.providers.find((x) => x.id === id)?.name ?? id;
  if (p.pricing === "monthly-plan") {
    const all = pricesFor(d, p.id);
    return [
      { q: "How much does private TRT cost in the UK?", a: `Monthly plans we track start at ${money(all[0]?.price)} (${pv(all[0]?.provider)}) and go up to ${money(all.at(-1)?.price)}. What is included varies: some plans include blood tests and consultations, others charge for them separately.` },
      { q: "Is TRT available on the NHS?", a: "Yes, if a doctor diagnoses low testosterone that needs treating. Private clinics are an option if you want faster access or more monitoring, but you pay for the medicine, tests and consultations." },
      { q: "What extra costs should I expect?", a: "Look for blood test fees (often £35 to £150 each), the first consultation, needles and sharps bins for injections, and add-ons such as HCG. We list what each provider says is included." },
    ];
  }
  const lad = cheapestLadder(d, p).filter((s) => s.step != null);
  const first = lad[0], top = lad.at(-1)!;
  const six = courseCost(d, p, 6).filter((r) => r.total != null);
  const s1 = stats(pricesFor(d, p.id, first.strength));
  return [
    { q: `How much does ${name} cost in the UK?`, a: `The ${first.strength} starting pack costs from ${money(first.cheapest?.price)} at ${pv(first.cheapest?.provider ?? "")}, against an average of ${money(s1?.avg)} across ${s1?.count} providers. The ${top.strength} pack costs from ${money(top.cheapest?.price)}.` },
    { q: `What does a 6-month course of ${name} cost?`, a: six.length ? `Following the usual titration ladder, six packs cost from ${money(six[0].total)} at ${pv(six[0].provider)}${six.length > 1 ? ` up to ${money(six.at(-1)!.total)} at ${pv(six.at(-1)!.provider)}` : ""}.` : "We don't yet have every strength from enough providers to add up a full course." },
    { q: `Why does the price of ${name} go up?`, a: `Higher strengths cost more per pack. Each pack lasts ${p.packDays} days, and most people step up a strength each pack until they reach the dose their prescriber settles on.` },
    { q: `Can I get ${name} on the NHS?`, a: `Some people can, through NHS weight management services, if they meet the clinical criteria. Most people in the UK pay privately through an online pharmacy or clinic.` },
    { q: "Are these pharmacies safe to use?", a: "We only list UK providers that publish their prices and, where we have checked, hold a GPhC pharmacy registration or a CQC or HIS registration. You can check any pharmacy yourself on the GPhC register." },
  ];
}

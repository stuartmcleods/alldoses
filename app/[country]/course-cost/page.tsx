import Link from "next/link";
import type { Metadata } from "next";
import { getData } from "@/lib/data";
import { calcProducts, productName } from "@/lib/view";
import CourseCalc from "@/components/CourseCalc";
import AlertSignup from "@/components/AlertSignup";

export const metadata: Metadata = { title: "GLP-1 course cost calculator: Mounjaro, Wegovy and pills", description: "Add up the real cost of a Mounjaro, Wegovy, Wegovy pill or Foundayo course across every titration step, at every registered UK pharmacy.", alternates: { canonical: "/uk/course-cost" } };

export default async function CourseCost({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params;
  const d = await getData();
  return (
    <>
      <section className="band">
        <div className="wrap">
          <div className="crumbs" style={{ color: "var(--soft)" }}><Link href={`/${country}`}>UK</Link> / Course cost</div>
          <h1>Course cost calculator</h1>
          <p className="muted">Pick a treatment and a length. We add up one pack per step of the usual ladder, then the maintenance strength, at each provider.</p>
          <CourseCalc products={calcProducts(d)} />
          <p className="note" style={{ marginTop: 16 }}>A provider is only totalled if it publishes a price for every strength in your course. Your prescriber decides your actual doses.</p>
        </div>
      </section>
      <AlertSignup products={d.products.map((x) => ({ id: x.id, name: productName(x) }))} />
    </>
  );
}

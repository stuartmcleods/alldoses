import test from "node:test";
import assert from "node:assert/strict";
import { amounts, compare, pageText, robotsAllows } from "../scripts/lib/pricecheck.mjs";

const html = `<html><head><style>.x{}</style><script>var a="£999.99"</script>
<script type="application/ld+json">{"offers":{"price":"148.00"}}</script></head>
<body><h2>2.5mg</h2><span>&pound;159.99</span><p>5mg £1,199.99</p><p>Was £ 99</p></body></html>`;

test("pageText and amounts read prices but skip scripts", () => {
  const a = amounts(pageText(html));
  assert.deepEqual(a, [99, 148, 159.99, 1199.99]);
});
test("compare confirms present prices and suggests near ones", () => {
  const res = compare([{ price: 159.99 }, { price: 140 }], [148, 159.99, 300]);
  assert.equal(res[0].result, "confirmed");
  assert.equal(res[1].result, "missing");
  assert.deepEqual(res[1].candidates, [148, 159.99]);
});
test("robots: longest match wins and * group applies", () => {
  const r = "User-agent: *\nDisallow: /checkout\nDisallow: /weight-loss/\nAllow: /weight-loss/mounjaro\n";
  assert.equal(robotsAllows(r, "https://x.com/weight-loss/mounjaro/"), true);
  assert.equal(robotsAllows(r, "https://x.com/weight-loss/wegovy"), false);
  assert.equal(robotsAllows(r, "https://x.com/about"), true);
  assert.equal(robotsAllows("", "https://x.com/a"), true);
});
test("robots: a group for our agent overrides *", () => {
  const r = "User-agent: *\nDisallow: /\n\nUser-agent: AllDosesPriceCheck\nAllow: /\n";
  assert.equal(robotsAllows(r, "https://x.com/p"), true);
});

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { review } = require("./review.js");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const cases = [
  ["Pay ₹500 to join", ["fee"]],
  ["Send Rs. 2,500", ["fee"]],
  ["Pay INr 700 before training", ["fee"]],
  ["Share your bank OTP", ["credentials"]],
  ["Please submit a copy of your Aadhaar", ["documents"]],
  ["We need you to upload your PAN card.", ["documents"]],
  ["No interview required. WhatsApp only.", ["guarantee", "chat"]],
  ["Guaranteed placement. Respond immediately.", ["guarantee", "pressure"]],
  ["No registration fee. Never share your OTP.", []],
  ["We don’t charge an application fee.", []],
  ["A training fee is not required.", []],
  ["Never share your OTP, but pay ₹500.", ["fee"]],
  ["No fee! Send us your password.", ["credentials"]],
  ["Apply for an internship in Vijayawada.", []],
  ["", []],
  ["We recruit via WhatsApp and email.", []],
  ["No interview required, pay ₹900.", ["fee", "guarantee"]],
  ["No interview fee is required.", []],
  ["We do not guarantee a job.", []],
  ["Pay\u00a0₹800. Telegram only.", ["fee", "chat"]]
];
for (const [source, ids] of cases) {
  test(source || "blank", () => assert.deepEqual(review(source).findings.map(x => x.id), ids));
}
test("offsets refer to original text even after an emoji", () => {
  const source = "🏢 Pay\u00a0₹800 now, pay ₹800 later.";
  const { checks, findings } = review(source);
  assert.equal(checks, 1);
  assert.equal(findings[0].spans.length, 2);
  for (const s of findings[0].spans) assert.equal(source.slice(s.start, s.end), s.phrase);
});
test("CLI leaves applicant text out of JSON", () => {
  const out = execFileSync(process.execPath, [path.join(__dirname, "cli.js")],
    { input: "Test Applicant: pay ₹200", encoding: "utf8" });
  assert.equal(JSON.parse(out).checks, 1);
  assert.doesNotMatch(out, /Applicant|200/);
});

"use strict";
const $ = id => document.getElementById(id);
const examples = [
  "Walk-in drive • Junior web developer\n\nWe are hiring 2026 and 2027 graduates. Guaranteed placement after one round. Pay ₹950 as a refundable registration fee to reserve your seat.\n\nReply within 30 minutes. WhatsApp only.",
  "Software intern • 12 weeks\n\nApply with a portfolio through our careers portal. The first step is a short coding exercise. We do not charge a registration fee. Never share your OTP.",
  "Offer letter • Data entry trainee\n\nYou have been selected. Please send a copy of your Aadhaar and share your OTP so we can issue your employee ID. Confirm immediately."
];
const samples = [...document.querySelectorAll("[data-example]")];
const input = $("input");
let questions = [];

function node(tag, text, className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  return el;
}

function refresh() {
  $("count").textContent = input.value.length.toLocaleString("en-IN") + " / 12,000";
  $("review").disabled = !input.value.trim();
  $("clear").disabled = !input.value;
  $("export").disabled = true;
  $("evidence").hidden = true;
  $("annotated").replaceChildren();
  $("findings").replaceChildren();
  $("total").textContent = "";
  $("summary").textContent = input.value.trim()
    ? "Select Review message to check the edited text."
    : "Paste a message or try an example.";
  samples.forEach((button, i) => button.setAttribute("aria-pressed", String(examples[i] === input.value)));
}

function annotate(findings) {
  const spans = findings.flatMap(f => f.spans.map(s => ({ ...s, weight: f.weight })));
  spans.sort((a, b) => a.start - b.start);
  const parent = $("annotated");
  parent.replaceChildren();
  let cursor = 0;
  for (const span of spans) {
    if (span.start < cursor) continue;
    parent.append(input.value.slice(cursor, span.start), node("mark", span.phrase, span.weight));
    cursor = span.end;
  }
  parent.append(input.value.slice(cursor));
  $("evidence").hidden = !spans.length;
}

function analyze() {
  const { findings, checks, context } = OfferLens.review(input.value);
  const summary = $("summary");
  const list = $("findings");
  summary.replaceChildren();
  list.replaceChildren();
  $("total").textContent = findings.length + " / 6 categories";
  if (checks) summary.append(node("span", checks + " to verify", "badge"));
  if (context) summary.append(node("span", context + " for context", "badge context"));
  if (!findings.length) summary.textContent = "No matching phrases. The employer and vacancy still need independent verification.";
  findings.forEach((item, index) => {
    const details = node("details", "", item.weight);
    details.open = index === 0;
    details.append(node("summary", item.title), node("p", item.reason), node("blockquote", "“" + item.question + "”"));
    list.append(details);
  });
  annotate(findings);
  questions = findings.map(f => f.question);
  $("export").disabled = !findings.length;
}

$("export").onclick = () => {
  const body = ["OfferLens | Questions for the recruiter", "",
    ...questions.map((question, i) => (i + 1) + ". " + question),
    "", "Phrase review only. Verify the vacancy independently."].join("\n");
  const link = node("a", "");
  link.href = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
  link.download = "interview-questions.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
input.addEventListener("input", refresh);
$("clear").onclick = () => { input.value = ""; refresh(); input.focus(); };
$("review").onclick = () => {
  analyze();
  if (matchMedia("(max-width: 800px)").matches) $("heading").scrollIntoView();
};
samples.forEach((button, i) => {
  button.onclick = () => { input.value = examples[i]; refresh(); analyze(); };
});
samples[0].click();

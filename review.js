/* Shared, offline text analysis for the browser and the Node CLI. */
(function (root) {
  "use strict";

  // A rule only flags the matching phrase. No sender reputation or link lookups.
  const rules = [
    {
      id: "fee", title: "Payment requested", weight: "check",
      reason: "The message mentions a candidate fee or deposit.",
      question: "Can the hiring team confirm in writing whether applicants must pay anything?",
      pattern: /\b(?:(?:registration|application|processing|training|interview|onboarding|joining|verification|placement|recruitment|equipment)\s+(?:fee[s]?|charge[s]?|deposit)|(?:refundable|security)\s+deposit|(?:pay|deposit|transfer|send)\s+(?:(?:a|an|of|just|only)\s+)*(?:₹|inr\b|rs\.?|\$)\s*[\d,]+)/giu
    },
    {
      id: "credentials", title: "Private codes requested", weight: "check",
      reason: "The sender asks for a code or login detail.",
      question: "Can I complete this step myself through the official portal, without sharing a code?",
      pattern: /\b(?:send|share|provide|forward|tell|text|submit|give|confirm|enter)\s+(?:(?:me|us|the|your|a|an|bank|mobile|email|account|login|upi)\s+){0,4}(?:otp|one[- ]time (?:password|code)|pin|password|cvv)s?\b/giu
    },
    {
      id: "documents", title: "Identity or bank details", weight: "check",
      reason: "The message asks for sensitive documents or financial details.",
      question: "Which documents are required at this stage, and where is the official upload portal?",
      pattern: /\b(?:send|share|provide|upload|submit|forward|attach)\s+(?:(?:a|an|your|copy|of|the|scanned|my|us|me)\s+){0,6}(?:aadhaar|aadhar|pan card|passport|bank (?:details|statement|account)|card number)\b/giu
    },
    {
      id: "guarantee", title: "Selection promised", weight: "context",
      reason: "The offer promises an outcome or skips an interview.",
      question: "What are the selection steps and who will evaluate my application?",
      pattern: /\b(?:guaranteed (?:job|offer|placement|selection|hiring)|(?:job|placement|selection) guaranteed|no interviews?(?!\s+(?:fees?|charges?)\b)(?: required| needed)?)\b/giu
    },
    {
      id: "pressure", title: "Time pressure", weight: "context",
      reason: "A short deadline could limit the time available for independent checks.",
      question: "Where can I find the deadline on the company's careers page?",
      pattern: /\b(?:act now|today only|(?:pay|respond|reply|apply|confirm|hurry) (?:now|immediately)|within (?:\d{1,3}|one|two|ten|thirty) (?:mins?|minutes?|hrs?|hours?))\b/giu
    },
    {
      id: "chat", title: "Chat-only contact", weight: "context",
      reason: "The sender limits contact to a messaging app.",
      question: "Can you send the job ID from a company email address?",
      pattern: /\b(?:(?:telegram|whats\s?app|signal) only|only (?:via |on |through )?(?:telegram|whats\s?app|signal))\b/giu
    }
  ];

  function disclaimed(text, start, end) {
    const before = text.slice(Math.max(0, start - 105), start)
      .split(/[.!?,;\n]|\b(?:but|however|except)\b/i).pop();
    const after = text.slice(end, end + 50);
    return /\b(?:no|never|without|don['’]t|doesn['’]t|won['’]t|do not|does not|will not|cannot|avoid|not required to|not to|not)\b(?:\s+\w+){0,8}\s*$/i.test(before)
      || /^\s+(?:(?:is|are|will be)\s+)?(?:not (?:required|charged|needed|applicable|collected)|waived|prohibited|free of charge)\b/i.test(after);
  }

  function review(source) {
    if (typeof source !== "string") throw new TypeError("Expected a string");
    const text = source.replace(/[\u00a0\u2007\u202f]/g, " ");
    const findings = [];
    for (const rule of rules) {
      const spans = [];
      for (const m of text.matchAll(rule.pattern)) {
        const start = m.index;
        const end = start + m[0].length;
        if (disclaimed(text, start, end)) continue;
        spans.push({ start, end, phrase: source.slice(start, end) });
      }
      const { id, title, reason, question, weight } = rule;
      if (spans.length) findings.push({ id, title, reason, question, weight, spans });
    }
    const checks = findings.filter(f => f.weight === "check").length;
    return { findings, checks, context: findings.length - checks };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { review };
  else root.OfferLens = { review };
})(globalThis);

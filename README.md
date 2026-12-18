# OfferLens

An offline reader for English recruitment messages. Paste a job post and get a set of follow-up questions tied to the wording of the post. The same JavaScript function powers the browser and the command line.

**Try this pair** — “Pay a registration fee” and “No registration fee”. The second example shows why a keyword search alone is insufficient.

## Run

Download the repository and open `index.html` directly. Pick **Walk-in**, **Internship** or **Offer letter**, then edit the sample and choose **Review message**. Expand each category to see the reasoning and a question you can ask. **Save questions** exports a text file without the original message.

For the command line, use Node.js 20 or newer. No dependency installation is needed.

```sh
node cli.js example.txt
node --test
```

The CLI also accepts standard input and returns JSON with category names and counts. The CLI leaves out the original text, while the library function returns character offsets for the browser to highlight.

## How it works

1. [review.js](review.js) normalizes selected spaces without changing string offsets.
2. Six patterns cover payment, private codes, identity documents, promised selection, short deadlines and chat-only contact. The first three are shown separately so a deadline alone is easy to distinguish from a payment request.
3. A short context check suppresses common disclaimers. Repeated mentions count as one category, with each occurrence highlighted.
4. [app.js](app.js) inserts messages as plain text. The app makes no network calls and does not store pasted messages.

## Limits and evaluation

This tool does not establish whether a vacancy is genuine. It does not check domains, employers or links. Long negations, unfamiliar wording and other languages may lead to incorrect or missed flags. Avoid pasting personal details.

The [tests](review.test.js) use synthetic examples, including an interview fee disclaimer, rupee amounts, repeated matches, Unicode offsets and CLI output. They check expected behavior on those examples. Measuring real-world performance would require independently labelled messages, separate training and evaluation data, and an error analysis by language.

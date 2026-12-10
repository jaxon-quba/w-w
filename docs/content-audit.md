# Content audit

<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->

Where the words and pictures come from, and what to confirm before launch. Illustrative examples explain technical decisions; they are not customer stories or measurements.

## Launch checklist

1. **Read the 5 files marked "new" or "mixed"** in the table below. Check examples against the stated scope and evidence.
2. **Open the 2 product sites listed under "Live products"** and confirm each still says what this site says about it.
3. **Check the company facts** in `content/site.ts`: the contact address (the mailbox must exist and be read), the social links, and the registered office shown in small print on the Contact page.
4. **Check the open roles** in `content/careers.ts` against the jobs listed on the Careers page.

## Files

| Status | Meaning |
| --- | --- |
| new | New wording about real things. Read it once. |
| mixed | Carried facts with new wording around them. Read the note. |
| carried | Taken from the previous site or a product's own site. |

| File | Status | Source | Note |
| --- | --- | --- | --- |
| `content/home.ts` | mixed | content/services.ts, content/products.ts, content/pages/about.ts, https://sayso.ybxlabs.com/ and the pictures in content/images/ | The introduction and section headings are new wording. The Sayso captions restate what Sayso’s public site documents: the passport photo, the spoken “I agree”, the finger signature, the record staff open from the booking and the signed PDF sent by email. Both Sayso pictures are stills of the product film on that site; its people and shop are demo data, as the credit line says. The three commitments under “What you can expect” follow the terms and the privacy policy. The FlavorGPT annotation describes two real screens. |
| `content/pages/about.ts` | mixed | https://ybxlabs.com/about-us, /products, /terms-conditions, /privacy-policy | New editorial copy based on the company’s published work. The descriptions of ownership, licensing and client data follow the terms and privacy policy. |
| `content/pages/company.ts` | mixed | https://ybxlabs.com/careers, /contact-us, and the published role descriptions | The working model, application requirements and contact channels are carried over. The introductions and form guidance are new wording. |
| `content/products.ts` | mixed | https://ybxlabs.com/services/flavorai, https://ybxlabs.com/services/flavorai-api, https://flavor-ai.tech/, https://sayso.ybxlabs.com/ | Checked December 10, 2026. YBX’s FlavorAI description documents routing criteria, cross-verification and telemetry; its API description documents self-hosting, provider connections and the OpenAI request format. The decision trace and the request are illustrative examples, not production records, and are labeled so on the page. FlavorGPT’s public site describes chat and tools; the user, model administration and white-label controls are visible in the three screenshots listed in content/images/sources.json. Sayso’s public site documents the signing sequence, the signed PDF, the counter record, the limits listed under “Its limits” (its agreements page, “What it does not do”) and how it is built (its about and security pages). The four Sayso pictures are stills of the product film on that site; the people and the shop in them are Sayso’s demo data. Each page opens with the situation the product answers; those sentences are new wording, not customer quotes. |
| `content/services.ts` | mixed | https://ybxlabs.com/services/*, /about-us, /terms-conditions and /privacy-policy | The four public service scopes are carried forward. Each page is written from the business’s side first: the problem, what the team gets, the engineering decision, its limits, what the people running it watch for, and the handover. The situations, signs and examples are illustrative engineering reasoning, labeled as such, not client work or measurements. Handover passages describe possible deliverables; ownership, data use and responsibilities follow the published policies. |
| `content/careers.ts` | carried | https://ybxlabs.com/careers | The open roles, carried over. When a role is filled, remove it here and remove its description from content/role-bodies.ts. |
| `content/legal/index.ts` | carried | https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy | The three policies, word for word. Each policy's text is in the file named after it in this folder; its title and dates are listed here. |
| `content/site.ts` | carried | https://ybxlabs.com (footer, contact page, terms and conditions) | Company facts. Every page and the structured data read them from here, so a fact is corrected in one place. The public contact address is hi@ybxlabs.com: make sure that mailbox exists and is read before launch. The registered office and its phone number are shown on the Contact page only, in small print, because payment providers require a merchant to publish them. |

Files with no note of their own:

- `content/bodies.ts`: Only looks up texts; has no content of its own.
- `content/index.ts`: Only gathers the other files; has no content of its own.
- `content/types.ts`: Types only.
- `content/service-types.ts`: Service article schema; no copy.
- `content/product-types.ts`: Product article schema; no copy.
- `content/role-bodies.ts`: Job descriptions. Covered by content/careers.ts.
- `content/legal/bodies.ts`: Only gathers the three policies.
- `content/legal/privacy-policy.ts`: Covered by content/legal/index.ts (word for word).
- `content/legal/terms-conditions.ts`: Covered by content/legal/index.ts (word for word).
- `content/legal/refund-policy.ts`: Covered by content/legal/index.ts (word for word).

## Live products

These products have public destinations. FlavorAI and FlavorAI API are available by inquiry, with no public product link.

| Product | What the site says | Where to check it |
| --- | --- | --- |
| FlavorGPT | A workspace for multi-model chat and connected tools, with model and branding controls for administrators. | https://flavor-ai.tech/ |
| Sayso | A rental agreement signed on the customer’s phone, with passport details, spoken consent and a signature in one record. | https://sayso.ybxlabs.com/ |

## Pictures

Masters are in `content/images/`; their origins are recorded in `content/images/sources.json`. Every one is a real screen of a real product. The Sayso stills come from its public product film, whose people and shop are demo data; `npm run sayso-captures` retakes them.

| Picture | Origin | Note |
| --- | --- | --- |
| `flavorgpt/chat` | screenshot | FlavorGPT, carried from the previous ybxlabs.com |
| `flavorgpt/admin-models` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |
| `flavorgpt/white-label` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |
| `sayso/signing` | screenshot | Product film on https://sayso.ybxlabs.com/, chapter “Sign”: the customer's phone with the signature drawn and the full name written. Taken December 10, 2026 with `npm run sayso-captures`. Demo data: Sayso states that Linh and Emma are made up. |
| `sayso/sealed` | screenshot | Product film on https://sayso.ybxlabs.com/, end of chapter “Sign”: the customer's phone once the agreement is sealed, with the record fingerprint and the PDF download. Taken December 10, 2026 with `npm run sayso-captures`. Demo data; Sayso states that Emma's face was made by a computer. |
| `sayso/record` | screenshot | Product film on https://sayso.ybxlabs.com/, chapter “Done”: the counter's phone with the signed record open (consent video, passport, signature). Taken December 10, 2026 with `npm run sayso-captures`. Demo data; Sayso states that Emma's face and voice were made by a computer. The passport is a specimen. |
| `sayso/board` | screenshot | Product film on https://sayso.ybxlabs.com/, last frame: the counter's board with the new rental filed under “Out now”. Taken December 10, 2026 with `npm run sayso-captures`. Demo data. |

Share images in `public/og/`, the payment backdrop and the site icons are drawn by `npm run share-images`. Crops, the marks laid over a picture and the examples set in type are presentation, not simulated product screens.

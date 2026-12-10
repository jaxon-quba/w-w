# Content audit

<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->

Where the words and pictures come from, and what to confirm before launch. Illustrative workflows explain technical decisions; they are not customer stories or measurements.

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
| `content/home.ts` | mixed | content/services.ts, content/products.ts and the original FlavorGPT workspace and admin screenshots in content/images/ | The service and product descriptions come from their respective entries. The editorial introduction and captions are new. The two interface details are views of actual screens, not a reconstruction. |
| `content/pages/about.ts` | mixed | https://ybxlabs.com/about-us, /products, /terms-conditions, /privacy-policy | New editorial copy based on the company’s published work. The descriptions of ownership, licensing and client data follow the terms and privacy policy. |
| `content/pages/company.ts` | mixed | https://ybxlabs.com/careers, /contact-us, and the published role descriptions | The working model, application requirements and contact channels are carried over. The introductions and form guidance are new wording. |
| `content/products.ts` | mixed | https://ybxlabs.com/services/flavorai, https://ybxlabs.com/services/flavorai-api, https://flavor-ai.tech/, https://sayso.ybxlabs.com/ | Checked December 10, 2026. YBX’s FlavorAI description documents routing criteria, cross-verification and telemetry; its API description documents self-hosting, provider connections and the OpenAI request format. The decision trace and request are editorial examples, not production records. FlavorGPT’s public site describes chat and tools; the user, model administration and white-label controls are visible in the three screenshots listed in content/images/sources.json. Sayso’s public site describes the signing sequence, the signed PDF and the counter record. Its /start?demo=1 page shows the customer steps. |
| `content/services.ts` | mixed | https://ybxlabs.com/services/*, /about-us, /terms-conditions and /privacy-policy | The four public service scopes are carried forward. The fit summaries, engineering decisions and labeled examples are new editorial material, not client work. Handover examples describe possible deliverables; ownership, data use and responsibilities follow the published policies. |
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

Masters are in `content/images/`; their origins are recorded in `content/images/sources.json`. Every one is a real screen of a real product.

| Picture | Origin | Note |
| --- | --- | --- |
| `flavorgpt/chat` | screenshot | FlavorGPT, carried from the previous ybxlabs.com |
| `flavorgpt/admin-models` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |
| `flavorgpt/white-label` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |

Share images in `public/og/` and the payment backdrop are generated by `npm run share-images`. Interface annotations, type and rules are presentation, not simulated product screens.

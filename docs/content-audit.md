# Content audit

<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->

Where the words, numbers and pictures on the site come from, and what to read, confirm or replace before the site goes live.

## Launch checklist

1. **Replace or delete the 5 sample items** listed under "Sample content". They are tagged "Sample" on staging and are hidden on production, so the site can launch with them still in the files, but the sections they fill will be empty until real ones exist.
2. **Read the 8 files marked "sample", "new" or "mixed"** in the table below. Each note says exactly what is new and what to confirm.
3. **Look at the 8 generated pictures** listed under "Pictures". They are abstract illustrations, not photographs of real people, clients or places. Swap in real photography whenever you have it.
4. **Check the company facts** in `content/site.ts` (address, registration number, phone, email addresses). Every page and the structured data read them from there.

## Files

| Status | Meaning |
| --- | --- |
| sample | Invented placeholder. Hidden in production. Replace or delete. |
| new | New wording about real things. Read it once. |
| mixed | Carried facts with new wording around them. Read the note. |
| carried | Taken from the previous site or a product's own site. |

| File | Status | Source | Note |
| --- | --- | --- | --- |
| `content/samples.ts` | sample |  | Invented placeholders that show how real case studies and client quotes will look. Every item carries `sample: true`, is tagged "Sample" on the page, and is hidden in production. Replace each one with a real engagement (and remove `sample: true`) or delete it. |
| `content/pages/about.ts` | mixed | https://ybxlabs.com/about-us | The paragraphs are carried from the previous About page. The headline, the section titles and the four principles are new wording built on sentences from that page and the privacy policy. |
| `content/pages/engagement.ts` | mixed | https://ybxlabs.com/pricing, https://ybxlabs.com/refund-policy, https://ybxlabs.com/terms-conditions, the previous service and product pages | The site publishes no prices. The first three engagement models restate the previous pricing page (per project, long-term, hourly) under the names used in contracts; the fourth restates what the product pages say about licensing. The commercial terms restate the refund policy, and ownership and the Statement of Work restate the terms and conditions. The steps from brief to kickoff restate the 24-hour reply and 48-hour kickoff the previous site promised. Read it once and confirm the four model names are the ones you use in proposals. |
| `content/pages/home.ts` | mixed | https://ybxlabs.com | The numbers, the process steps and the trust statements are carried from the previous site and its policies. The headlines and the "problem" paragraph are new marketing wording. |
| `content/pages/trust.ts` | mixed | https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy, the previous service and product pages, https://sayso.ybxlabs.com/security | A new page that gathers statements already made in the policies and on product pages. Nothing here is a new promise. The paragraph about this website's forms describes how this codebase works. The "what we do not claim" section and the security contact are new: confirm you are happy to publish them. |
| `content/products.ts` | mixed | https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com | Features, steps and questions are carried from the previous site and from each product's own site. Headlines and connecting sentences are new wording. Two claims of the previous site were left out because they could not be checked: "billions of requests per second" and "50% less price". Put them back only with evidence. No prices are shown: Sayso's plans are named by fleet size and link to sayso.ybxlabs.com, which stays the source of truth for them. |
| `content/scenes.ts` | mixed | https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com | Data for the interactive product scenes. The FlavorGPT screenshots are real. The router and verification scenes are simulations and say so on the page: provider and model names come from the product sites, while latencies, prices and answers are illustrative. The Sayso story (Linh and Emma) is the made-up example from the Sayso site. |
| `content/services.ts` | mixed | https://ybxlabs.com/services/* and https://ybxlabs.com/about-us | Capabilities, stacks, process, reasons and questions are carried from the previous service pages. Headlines are new wording. The "AI and Machine Learning" page is new: its summary comes from the About page and its capability list restates what FlavorAI and FlavorGPT already do. Read it before launch. |
| `content/careers.ts` | carried | https://ybxlabs.com/careers | Roles, perks and the application steps are carried over. When a role is filled, remove it here and remove its description from content/role-bodies.ts. |
| `content/legal/index.ts` | carried | https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy | The three policies, word for word. Each policy's text is in the file named after it in this folder; its title and dates are listed here. |
| `content/site.ts` | carried | https://ybxlabs.com (footer, contact page, terms and conditions) | Company facts. Every page and the structured data read them from here, so a fact is corrected in one place. The public contact address is hi@ybxlabs.com: make sure that mailbox exists and is read before launch. The registered office and its phone number are shown on the Contact page only, in small print, because payment providers require a merchant to publish them. |

Files with no note of their own:

- `content/bodies.ts`: Only looks up texts; has no content of its own.
- `content/index.ts`: Only gathers the other files; has no content of its own.
- `content/types.ts`: Types only.
- `content/role-bodies.ts`: Job descriptions. Covered by content/careers.ts.
- `content/legal/bodies.ts`: Only gathers the three policies.
- `content/legal/privacy-policy.ts`: Covered by content/legal/index.ts (word for word).
- `content/legal/terms-conditions.ts`: Covered by content/legal/index.ts (word for word).
- `content/legal/refund-policy.ts`: Covered by content/legal/index.ts (word for word).

## Sample content

Every item below is invented. It is shown with a "Sample" tag on staging and development builds and is hidden on production (unless `NUXT_PUBLIC_SHOW_SAMPLES=true`).

| Where | What |
| --- | --- |
| `content/samples.ts` → `caseSnapshots[0]` | Six model vendors behind one governed endpoint |
| `content/samples.ts` → `caseSnapshots[1]` | A settlement ledger that reconciles itself |
| `content/samples.ts` → `caseSnapshots[2]` | From a paper counter to a signed phone in three minutes |
| `content/samples.ts` → `quotes[0]` | They treated our backend like their own product. The first review found the bottleneck we had been working aro |
| `content/samples.ts` → `quotes[1]` | One team for the model layer, the infrastructure and the app meant one conversation instead of four vendors po |

## Pictures

Masters are in `content/images/`; their origins are recorded in `content/images/sources.json`.

| Picture | Origin | Note |
| --- | --- | --- |
| `brand/threads-converge` | generated | Abstract illustration of the Convergence idea, used on the About page |
| `services/ai-ml` | generated | Abstract illustration for the AI and Machine Learning service |
| `services/web3` | generated | Abstract illustration for the Web3 and Blockchain service |
| `services/architecture` | generated | Abstract illustration for the Architectural Planning service |
| `services/open-source` | generated | Abstract illustration for the Open Source service |
| `services/development` | generated | Abstract illustration for the Development service |
| `services/consulting` | generated | Abstract illustration for the Consulting service |
| `services/workshops` | generated | Abstract illustration for the Workshops and Trainings service |
| `flavorgpt/chat` | screenshot | FlavorGPT, carried from the previous ybxlabs.com |
| `flavorgpt/admin-models` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |
| `flavorgpt/white-label` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |
| `flavorgpt/panel-mcp` | screenshot | FlavorGPT, cut from a screenshot on the previous ybxlabs.com |
| `flavorgpt/panel-openapi` | screenshot | FlavorGPT, cut from a screenshot on the previous ybxlabs.com |
| `flavorgpt/panel-knowledge` | screenshot | FlavorGPT, cut from a screenshot on the previous ybxlabs.com |
| `flavorgpt/panel-model` | screenshot | FlavorGPT, cut from a screenshot on the previous ybxlabs.com |
| `flavorgpt/panel-assistant` | screenshot | FlavorGPT, cut from a screenshot on the previous ybxlabs.com |

Also drawn by code, with nothing to verify: the hero threads, the logo, the share images in `public/og/` (`npm run og`), the icons, and the payment page background.

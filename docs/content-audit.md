# Content audit

<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->

Where the words, numbers and pictures on the site come from, and what to read or confirm before the site goes live. Nothing on the site is invented: there is no placeholder content.

## Launch checklist

1. **Read the 7 files marked "new" or "mixed"** in the table below. Each note says exactly what is new and what to confirm.
2. **Open the 2 sources listed under "Proof"** and confirm each page still says what the site quotes from it.
3. **Look at the 8 generated pictures** listed under "Pictures". They are abstract illustrations, not photographs of real people, clients or places. Swap in real photography whenever you have it.
4. **Check the company facts** in `content/site.ts`: the contact address (the mailbox must exist and be read), the social links, and the registered office shown in small print on the Contact page.
5. **Client stories:** none yet. The home page shows only the live products until a story is added to `content/proof.ts`, with the client's agreement.

## Files

| Status | Meaning |
| --- | --- |
| new | New wording about real things. Read it once. |
| mixed | Carried facts with new wording around them. Read the note. |
| carried | Taken from the previous site or a product's own site. |

| File | Status | Source | Note |
| --- | --- | --- | --- |
| `content/pages/about.ts` | mixed | https://ybxlabs.com/about-us | The paragraphs are carried from the previous About page. The headline, the section titles and the four principles are new wording built on sentences from that page and the privacy policy. |
| `content/pages/engagement.ts` | mixed | https://ybxlabs.com/pricing, https://ybxlabs.com/refund-policy, https://ybxlabs.com/terms-conditions, the previous service and product pages | The site publishes no prices. The first three engagement models restate the previous pricing page (per project, long-term, hourly) under the names used in contracts; the fourth restates what the product pages say about licensing. The commercial terms restate the refund policy, and ownership and the Statement of Work restate the terms and conditions. The steps from brief to kickoff restate the 24-hour reply and 48-hour kickoff the previous site promised. Read it once and confirm the four model names are the ones you use in proposals. |
| `content/pages/home.ts` | mixed | https://ybxlabs.com | The numbers, the process steps and the trust statements are carried from the previous site and its policies. The headlines and the "problem" paragraph are new marketing wording. The "In production" section takes its items from content/proof.ts. |
| `content/pages/trust.ts` | mixed | https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy, the previous service and product pages, https://sayso.ybxlabs.com/security | A new page that gathers statements already made in the policies and on product pages. Nothing here is a new promise. The paragraph about this website's forms describes how this codebase works. The "what we do not claim" section and the security contact are new: confirm you are happy to publish them. |
| `content/products.ts` | mixed | https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com | Features, steps and questions are carried from the previous site and from each product's own site. Headlines and connecting sentences are new wording. Two claims of the previous site were left out because they could not be checked: "billions of requests per second" and "50% less price". Put them back only with evidence. No prices are shown: Sayso's plans are named by fleet size and link to sayso.ybxlabs.com, which stays the source of truth for them. |
| `content/scenes.ts` | mixed | https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com | Data for the interactive product scenes. The FlavorGPT screenshots are real. The router and verification scenes are simulations and say so on the page: provider and model names come from the product sites, while the relative strengths that decide a route, the latency shown and the answers are illustrative. The Sayso story (Linh and Emma) is the made-up example from the Sayso site. |
| `content/services.ts` | mixed | https://ybxlabs.com/services/* and https://ybxlabs.com/about-us | Capabilities, stacks, process, reasons and questions are carried from the previous service pages. Headlines are new wording. The "AI and Machine Learning" page is new: its summary comes from the About page and its capability list restates what FlavorAI and FlavorGPT already do. Read it before launch. |
| `content/careers.ts` | carried | https://ybxlabs.com/careers | Roles, perks and the application steps are carried over. When a role is filled, remove it here and remove its description from content/role-bodies.ts. |
| `content/legal/index.ts` | carried | https://ybxlabs.com/privacy-policy, /terms-conditions, /refund-policy | The three policies, word for word. Each policy's text is in the file named after it in this folder; its title and dates are listed here. |
| `content/proof.ts` | carried | https://sayso.ybxlabs.com, https://flavor-ai.tech | Proof a visitor can check. Each item says only what its source page says, and links to that page. Both pages were read on 10 December 2026: if a product site changes, change the item to match. There are no client stories yet; add one only when the client has agreed to be named. |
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

## Proof

Shown on the home page under "In production". Every statement is made on the product's own public site, which the page links to.

| Product | What the site says | Where to check it |
| --- | --- | --- |
| Sayso · rentals and tours | Running a rental counter, every day. Sayso was built with a rental and tour company in northern Vietnam, where motorbikes go out every morning and tours leave for the mountains. It runs their counter every day. 3 min: From link to signed agreement, with no app 7: Records left behind by one signature 3: Languages customers read, speak and sign in | https://sayso.ybxlabs.com/ |
| FlavorGPT · AI workspace | A public AI workspace, live today. FlavorGPT is live at flavor-ai.tech: multi-model chat, autonomous agents, MCP tool integration, a personal knowledge base, and code preview and deploy built in. 6: Models in one message 32-char: Fingerprint sign-in, no email needed 1 click: To deploy code to a public URL | https://flavor-ai.tech/ |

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

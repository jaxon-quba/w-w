# Content audit

<!-- Written by `npm run content:audit`. Do not edit by hand: change the content files and run it again. -->

Where the words and pictures on the site come from, and what to read or confirm before the site goes live. Nothing on the site is invented: there is no placeholder content, and no stock or generated picture.

## Launch checklist

1. **Read the 5 files marked "new" or "mixed"** in the table below. Each note says exactly what is new and what to confirm. The site says little on purpose, so this is a short read.
2. **Open the 2 product sites listed under "Live products"** and confirm each still says what this site says about it.
3. **Check the company facts** in `content/site.ts`: the contact address (the mailbox must exist and be read), the social links, and the registered office shown in small print on the Contact page.
4. **Check the open roles** in `content/careers.ts`. The Careers page, the menu and the flock's formation on that page all count them.

## Files

| Status | Meaning |
| --- | --- |
| new | New wording about real things. Read it once. |
| mixed | Carried facts with new wording around them. Read the note. |
| carried | Taken from the previous site or a product's own site. |

| File | Status | Source | Note |
| --- | --- | --- | --- |
| `content/pages/company.ts` | new | https://ybxlabs.com/careers, /contact-us | The few lines on the Careers, Contact, Start and "not found" pages. New wording; the reply time and the working model are carried from the previous site. |
| `content/film.ts` | mixed | https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com | The home page. Each chapter is a question and one line; the product and service chapters take their question from content/products.ts and content/services.ts. The lines are new wording of carried facts. The contract clause in the FlavorAI demo is a made-up example, and the page says "example" beside it. |
| `content/pages/about.ts` | mixed | https://ybxlabs.com/about-us, /terms-conditions, /privacy-policy | Facts carried from the previous About page and the policies, in new and much shorter wording. Nothing here is a new promise. |
| `content/products.ts` | mixed | https://ybxlabs.com, https://flavor-ai.tech, https://sayso.ybxlabs.com | Every fact is carried from the previous site or from the product's own site; the questions and the sentences around the facts are new wording. Two claims of the previous site are left out because they could not be checked: "billions of requests per second" and "50% less price". FlavorGPT and Sayso are public: their pages link to them, and what is said here can be checked there. |
| `content/services.ts` | mixed | https://ybxlabs.com/services/* and https://ybxlabs.com/about-us | The four services the company offers publicly. What each consists of is carried from the previous service pages and the About page; the questions are new wording. The "AI and Machine Learning" lines restate the About page and what FlavorAI and FlavorGPT already do. |
| `content/careers.ts` | carried | https://ybxlabs.com/careers | The open roles, carried over. When a role is filled, remove it here and remove its description from content/role-bodies.ts. |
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

## Live products

These products are public. The site calls them "Live", links to them, and says about them only what their own sites say.

| Product | What the site says | Where to check it |
| --- | --- | --- |
| FlavorGPT | FlavorGPT connects to your databases, APIs and files. Its agents reason, write code and ship it. Use it as it is, or put your own brand on it. 100+: Language models in one workspace. 6: Models can answer one message. 1 click: To deploy code to a public address. | https://flavor-ai.tech/ |
| Sayso | The customer photographs their passport, says one sentence on video and signs with a finger. Sayso seals all three, and runs a rental counter in northern Vietnam every day. 3 min: From link to signed agreement. No app: A phone with a camera and a browser. 3: Languages: English, Vietnamese, Chinese. | https://sayso.ybxlabs.com/ |

## Pictures

Masters are in `content/images/`; their origins are recorded in `content/images/sources.json`. Every one is a real screen of a real product.

| Picture | Origin | Note |
| --- | --- | --- |
| `flavorgpt/chat` | screenshot | FlavorGPT, carried from the previous ybxlabs.com |
| `flavorgpt/admin-models` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |
| `flavorgpt/white-label` | screenshot | FlavorGPT admin, carried from the previous ybxlabs.com |

Everything else a visitor sees is drawn by code: the world and its still frames in `public/world/`, the share images in `public/og/` (both by `npm run stills`), the logo and the icons.

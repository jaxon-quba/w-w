import type { Locator, Page } from '@playwright/test'
import { findProduct, findService, home, servicePassages, site, workspaceNote, type Service } from '../../content'
import { parseInline, plainText } from '../../shared/inline'
import { products, productPaths, services, servicePaths } from '../catalog'
import { expect, expectNoSidewaysScroll, tabTo, test } from './support/helpers'
import { annotationQuestion, expectWorkspaceScreen, workspaceAnnotation } from './support/workspace'

/**
 * What a visitor can read and do before any script runs. Every page is
 * pre-rendered, so the offering, the featured work and the way to the brief
 * have to be in the HTML, and the one visual control has to be optional.
 */
test.use({ javaScriptEnabled: false })

const ACCENT = 'rgb(107, 26, 42)'

/** The picture a visitor is actually shown: loaded, and the crop meant for this screen. */
async function expectPicture(image: Locator, alt: string, file: string) {
  await expect(image).toBeVisible()
  await expect(image).toHaveAccessibleName(alt)
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate((img: HTMLImageElement) =>
    img.complete && img.naturalWidth > 1 ? new URL(img.currentSrc).pathname : '')).toMatch(new RegExp(`^/img/${file}-[0-9a-f]{10}-\\d+\\.(?:avif|webp)$`))
}

test('the home page says what YBX builds and offers one action before anything else', async ({ page }) => {
  expect((await page.goto('/'))?.status()).toBe(200)
  const main = page.getByRole('main')
  const intro = main.locator('#arrival')
  await expect(intro.getByRole('heading', { level: 1, name: home.title, exact: true })).toBeVisible()
  await expect(intro.getByText(home.lead, { exact: true })).toBeVisible()
  // One primary action, and nothing competing with it.
  await expect(intro.getByRole('link')).toHaveCount(1)
  await expect(intro.getByRole('link', { name: 'Discuss a project', exact: true })).toHaveAttribute('href', '/start')
  await expect(intro.getByRole('button')).toHaveCount(0)

  // The work comes directly after the introduction, then the two directories.
  expect(await main.locator('[data-section]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-section'))))
    .toEqual(['work', 'services', 'products'])
  expect(await main.locator(':scope > div > section').evaluateAll(nodes => nodes.map(node => node.id)))
    .toEqual(['arrival', 'work', 'build', 'products', 'start'])
})

test('the Sayso outcome is told by two pictures and their captions, with the control untouched', async ({ page, isMobile }) => {
  await page.goto('/')
  const work = page.getByRole('main').locator('[data-section="work"]')
  const { title, phone, record, credit, trace } = home.work
  const sayso = findProduct('sayso')!

  await expect(work.getByText(`${home.work.label} · ${sayso.name}`, { exact: true })).toBeVisible()
  await expect(work.getByRole('heading', { level: 2, name: title, exact: true })).toBeVisible()

  // Nothing has been pressed: both sides are already on the page, each explained.
  const control = work.getByRole('switch', { name: trace.label, exact: true })
  await expect(control).not.toBeChecked()
  for (const side of [phone, record]) {
    await expect(work.getByText(side.label, { exact: true })).toBeVisible()
    await expect(work.getByText(side.text, { exact: true })).toBeVisible()
  }
  await expect(work.getByText(trace.note, { exact: true })).toBeHidden()

  // Real stills: the whole phone on a wide screen, a close crop of the signing step on a narrow one.
  const pictures = work.getByRole('img')
  await expect(pictures).toHaveCount(2)
  await expectPicture(pictures.nth(0), phone.alt, isMobile ? 'sayso-signing-close' : 'sayso-signing')
  await expectPicture(pictures.nth(1), record.alt, 'sayso-record-detail')

  // The pictures are labeled for what they are.
  await expect(work.getByText(credit, { exact: true })).toBeVisible()
  expect(credit).toMatch(/demo data/)
  await expect(work.getByRole('link', { name: home.work.more, exact: true })).toHaveAttribute('href', '/products/sayso')
  await expect(work.getByRole('link', { name: home.work.site, exact: true })).toHaveAttribute('href', sayso.url!)
  await expectNoSidewaysScroll(page)
})

test('the two signatures share one line on a wide screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On a phone the two crops are stacked.')
  await page.goto('/')
  const work = page.locator('[data-section="work"]')
  await work.scrollIntoViewIfNeeded()
  for (const image of await work.getByRole('img').all()) {
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 1)).toBe(true)
  }
  // The middle of each signature box, and the line drawn between the pictures.
  const middles = await work.locator('.shot .mark').evaluateAll(marks => marks
    .filter(mark => mark.checkVisibility())
    .map((mark) => {
      const box = mark.getBoundingClientRect()
      return { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
    }))
  expect(middles).toHaveLength(2)
  const line = await work.locator('.datum').evaluate(node => node.getBoundingClientRect().top)
  for (const box of middles) {
    expect(line, 'the line passes through the signature').toBeGreaterThan(box.top)
    expect(line, 'the line passes through the signature').toBeLessThan(box.bottom)
  }
  // The phone is on the left, the record on the right, and they do not overlap.
  expect(middles[0]!.right).toBeLessThan(middles[1]!.left)
})

test('"Trace the signature" is optional, works from the keyboard and needs no script', async ({ page }) => {
  await page.goto('/')
  const work = page.locator('[data-section="work"]')
  const control = work.getByRole('switch', { name: home.work.trace.label, exact: true })
  const note = work.getByText(home.work.trace.note, { exact: true })
  const marks = work.locator('.shot .mark')
  const lit = () => marks.evaluateAll((nodes, accent) => nodes
    .filter(node => node.checkVisibility())
    .map(node => getComputedStyle(node).outlineColor === accent), ACCENT)

  expect(await lit()).toEqual([false, false])
  await tabTo(page, control)
  await page.keyboard.press('Space')
  await expect(control).toBeChecked()
  await expect(note).toBeVisible()
  await expect.poll(lit).toEqual([true, true])
  await expectNoSidewaysScroll(page)

  await page.keyboard.press('Space')
  await expect(control).not.toBeChecked()
  await expect(note).toBeHidden()
  await expect.poll(lit).toEqual([false, false])
})

test('the home page lists four situations and four products, and ends with a way to talk', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('main')
  for (const [section, destinations] of [['services', servicePaths], ['products', productPaths]] as const) {
    const directory = main.locator(`[data-section="${section}"]`)
    await expect(directory.getByRole('heading', { level: 2, name: home[section].title, exact: true })).toBeVisible()
    await expect(directory.getByText(home[section].lead, { exact: true })).toBeVisible()
    const urls = await directory.locator(`a[href^="/${section}/"]`).evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
    expect(urls.sort(), section).toEqual([...destinations].sort())
  }

  const situations = main.locator('[data-section="services"]')
  for (const { slug } of services) {
    const { name, situation, fit } = findService(slug)!
    await expect(situations.locator(`a[href="/services/${slug}"]`)).toHaveAccessibleName(name)
    await expect(situations.getByRole('heading', { level: 3, name, exact: true })).toBeVisible()
    await expect(situations.getByText(situation, { exact: true })).toBeVisible()
    await expect(situations.getByText(fit, { exact: true })).toBeVisible()
  }
  await expect(situations).not.toContainText(/Consulting|Workshops|Trainings/)

  for (const { slug, name, publicUrl } of products) {
    const entry = main.locator(`[data-section="products"] #${slug}`)
    await expect(entry.locator(`a[href="/products/${slug}"]`)).toHaveAccessibleName(name)
    await expect(entry.getByRole('heading', { level: 3, name, exact: true })).toBeVisible()
    await expect(entry.getByText(findProduct(slug)!.summary, { exact: true })).toBeVisible()
    await expect(entry.getByText(publicUrl ? 'Public product' : 'On request', { exact: true })).toBeVisible()
  }

  const invite = main.locator('#start')
  await expect(invite.getByRole('heading', { level: 2, name: home.next.title, exact: true })).toBeVisible()
  await expect(invite.getByRole('link', { name: site.contact.email })).toHaveAttribute('href', `mailto:${site.contact.email}`)
  for (const item of home.next.expect) {
    await expect(invite.getByText(item.text, { exact: true })).toBeVisible()
    if (item.href) await expect(invite.getByRole('link', { name: item.link, exact: true })).toHaveAttribute('href', item.href)
  }
  // The brief itself lives on its own page.
  await expect(main.getByTestId('brief-send')).toHaveCount(0)
  await expect(main.locator('form')).toHaveCount(0)

  const discuss = main.getByRole('link', { name: 'Discuss a project', exact: true })
  await expect(discuss).toHaveCount(2)
  for (const link of await discuss.all()) await expect(link).toHaveAttribute('href', '/start')
  await discuss.last().click()
  await expect(page).toHaveURL(url => url.pathname === '/start')
  await expect(page.getByTestId('brief-send')).toBeVisible()
  await expect(page.getByRole('form').getByRole('link', { name: 'hi@ybxlabs.com' })).toHaveAttribute('href', 'mailto:hi@ybxlabs.com')
})

/** A named part of an article: its label in the margin, its heading and every paragraph, links included. */
async function expectPart(main: Locator, part: { label: string, heading: string, paragraphs?: string[] }) {
  const row = main.locator('section.article-row').filter({ has: main.page().getByRole('heading', { level: 2, name: part.heading, exact: true }) })
  await expect(row).toHaveCount(1)
  await expect(row.getByText(part.label, { exact: true })).toBeVisible()
  for (const paragraph of part.paragraphs ?? []) {
    const shown = row.getByText(plainText(paragraph), { exact: true })
    await expect(shown).toBeVisible()
    for (const token of parseInline(paragraph)) {
      if (token.type === 'link') await expect(shown.getByRole('link', { name: token.text, exact: true })).toHaveAttribute('href', token.href)
    }
  }
  return row
}

async function openArticle(page: Page, path: string, article: { name: string, situation: string, lead: string }) {
  expect((await page.goto(path))?.status(), path).toBe(200)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1, name: article.name, exact: true })).toBeVisible()
  // The page leads with the situation, in the reader's terms, before any engineering.
  await expect(main.getByText(article.situation, { exact: true })).toBeVisible()
  await expect(main.getByText(article.lead, { exact: true })).toBeVisible()
  const order = await main.evaluate((node, texts) => texts.map(text => (node as HTMLElement).innerText.indexOf(text)), [article.name, article.situation, article.lead])
  expect(order).toEqual([...order].sort((a, b) => a - b))
  return main
}

async function visibleLink(main: Locator, href: string) {
  const link = main.locator(`a[href="${href}"]`).first()
  await expect(link).toBeVisible()
  await expect(link).toHaveAccessibleName(/\S/)
}

// A title alone isn't the example: a reader needs the evidence and its
// consequence, the states, the two code paths, or the regression fixture.
function exampleDetails(example: Service['example']) {
  switch (example.kind) {
    case 'source-check': return [...example.sources, example.result].map(note => note.text)
    case 'settlement': return example.states.map(state => state.text)
    case 'queue': return [...example.paths.flatMap(path => path.steps), example.boundary.text]
    case 'patch': return [example.fixture.text, ...example.entries.map(entry => entry.text)]
  }
}

for (const { slug } of services) {
  test(`/services/${slug} reads from the business's side and links to the right project preset`, async ({ page }) => {
    const service = findService(slug)!
    const main = await openArticle(page, `/services/${slug}`, service)

    // Problem, outcome, decision, limits, then the signs to watch for, then the handover.
    const expected = [...servicePassages.slice(0, 4).map(part => part.label), 'When to step in', servicePassages[4]!.label]
    await expect(main.locator('section.article-row .row-name')).toHaveText(expected)
    for (const part of servicePassages) await expectPart(main, { label: part.label, ...service[part.key] })

    const watch = await expectPart(main, { label: 'When to step in', heading: service.watch.heading })
    const rows = watch.getByRole('row')
    await expect(rows).toHaveCount(service.watch.rows.length + 1)
    for (const [i, row] of service.watch.rows.entries()) {
      await expect(rows.nth(i + 1).getByRole('rowheader')).toHaveText(row.sign)
      await expect(rows.nth(i + 1).getByRole('cell')).toHaveText(row.meaning)
    }

    // The example is part of the decision, and says that it is an example.
    const decision = await expectPart(main, { label: 'The decision', heading: service.decision.heading })
    const example = service.example
    const figure = decision.getByRole('figure')
    for (const text of ['Illustrative example', example.title, example.context]) {
      await expect(figure.getByText(text, { exact: true })).toBeVisible()
    }
    const details = exampleDetails(example)
    expect(details.length, slug).toBeGreaterThan(1)
    for (const text of details) await expect(figure).toContainText(text, { useInnerText: true })
    await expect(main.getByRole('img')).toHaveCount(0)

    await expect(main.getByText(service.briefNote, { exact: true })).toBeVisible()
    for (const name of ['Start a project', 'Open the project brief']) {
      await expect(main.getByRole('link', { name, exact: true })).toHaveAttribute('href', `/start?interest=${slug}`)
    }
    if (service.shownBy) await visibleLink(main, `/products/${service.shownBy}`)
    await expectNoSidewaysScroll(page)
  })
}

for (const { slug, name, publicUrl } of products) {
  test(`/products/${slug} explains ${name} from its operator's side, and how to get it`, async ({ page }) => {
    const product = findProduct(slug)!
    const main = await openArticle(page, `/products/${slug}`, product)
    for (const section of product.sections) await expectPart(main, section)

    await expect(main.getByText(publicUrl ? 'Public product' : 'Available on request', { exact: true })).toBeVisible()
    for (const action of product.actions) {
      const links = main.getByRole('link', { name: action.label, exact: true })
      // Every action is offered with the introduction and again after the article.
      await expect(links).toHaveCount(2)
      for (const link of await links.all()) await expect(link).toHaveAttribute('href', action.href)
    }
    if (publicUrl) await visibleLink(main, publicUrl)
    else {
      await visibleLink(main, `/start?interest=${slug}`)
      await expect(main.getByText('Public site', { exact: true })).toHaveCount(0)
    }

    const exhibit = product.exhibit
    if (exhibit.kind === 'workspace') {
      await expectWorkspaceScreen(page, 'workspace')
    }
    else if (exhibit.kind === 'stills') {
      // Real pictures, in order, each with its caption, and a credit that names the demo data.
      const figure = main.getByRole('figure', { name: exhibit.title })
      await expect(figure.getByRole('listitem')).toHaveCount(exhibit.frames.length)
      for (const [i, frame] of exhibit.frames.entries()) {
        const item = figure.getByRole('listitem').nth(i)
        await expectPicture(item.getByRole('img'), frame.alt, frame.picture.replace('/', '-'))
        await expect(item.getByText(frame.caption, { exact: true })).toBeVisible()
      }
      await expect(figure.getByText(exhibit.credit, { exact: true })).toBeVisible()
    }
    else {
      // An illustrative example sits in the article, under a label that says so.
      const figure = main.getByRole('figure')
      await expect(figure).toHaveCount(1)
      expect(exhibit.label).toMatch(/^Illustrative/)
      for (const text of [exhibit.label, exhibit.title, exhibit.caption]) await expect(figure.getByText(text, { exact: true })).toBeVisible()
      if (exhibit.kind === 'request') {
        await expect(figure.getByText(exhibit.endpoint, { exact: true })).toBeVisible()
        await expect(figure.locator('pre')).toHaveText(exhibit.body)
      }
      else {
        await expect(figure).toContainText(exhibit.passage, { useInnerText: true })
        await expect(figure.getByRole('listitem')).toHaveCount(exhibit.steps.length)
        for (const step of exhibit.steps) await expect(figure.getByText(step.detail, { exact: true })).toBeVisible()
      }
      await expect(main.getByRole('img')).toHaveCount(0)
    }

    // A part that names a real screen shows that screen.
    for (const section of product.sections) {
      if (!section.screen) continue
      const row = main.locator('section.article-row').filter({ has: page.getByRole('heading', { level: 2, name: section.heading, exact: true }) })
      await expectPicture(row.getByRole('img'), section.screen.alt, section.screen.picture.replace('/', '-'))
    }
    await expectNoSidewaysScroll(page)
  })
}

test('/products/flavorgpt: the native annotation swaps two real screens and explains who controls model access', async ({ page }) => {
  await page.goto('/products/flavorgpt')
  const { note, summary } = workspaceAnnotation(page)
  const answer = note.getByText(workspaceNote.answer, { exact: true })
  await expect(summary).toHaveText(annotationQuestion)
  await expect(note).toHaveJSProperty('open', false)
  await expect(answer).toBeHidden()
  await expectWorkspaceScreen(page, 'workspace')
  await summary.press('Enter')
  await expect(note).toHaveJSProperty('open', true)
  await expect(answer).toBeVisible()
  await expectWorkspaceScreen(page, 'admin')
  await expectNoSidewaysScroll(page)
  await summary.press('Space')
  await expect(note).toHaveJSProperty('open', false)
  await expect(answer).toBeHidden()
  await expectWorkspaceScreen(page, 'workspace')
})

test('the FlavorGPT interface study stays on the FlavorGPT page', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.workspace-figure, details[data-workspace-note]')).toHaveCount(0)
  await expect(page.getByRole('main').locator('img[src*="flavorgpt"]')).toHaveCount(0)
})

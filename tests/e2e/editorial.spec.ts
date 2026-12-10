import type { Locator, Page } from '@playwright/test'
import { findProduct, findService, home, workspaceNote, type Service } from '../../content'
import { parseInline, plainText } from '../../shared/inline'
import { products, productPaths, services, servicePaths } from '../catalog'
import { expect, expectNoSidewaysScroll, test } from './support/helpers'
import { annotationQuestion, expectWorkspaceScreen, workspaceAnnotation } from './support/workspace'

/** Reading and following a link should not require hydrating a pre-rendered page. */
test.use({ javaScriptEnabled: false })

test('the home page publishes both directories and a project link, not a second brief', async ({ page }) => {
  expect((await page.goto('/'))?.status()).toBe(200)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1, name: home.title, exact: true })).toBeVisible()
  await expect(main.getByText(home.lead, { exact: true })).toBeVisible()
  expect(await main.locator('[data-section="services"], [data-section="products"]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-section'))))
    .toEqual(['services', 'products'])
  for (const [section, destinations] of [['services', servicePaths], ['products', productPaths]] as const) {
    const directory = main.locator(`[data-section="${section}"]`)
    await expect(directory).toBeVisible()
    await expect(directory.getByRole('heading', { level: 2, name: home[section].title, exact: true })).toBeVisible()
    await expect(directory.getByText(home[section].lead, { exact: true })).toBeVisible()
    const links = directory.locator(`a[href^="/${section}/"]`)
    const urls = await links.evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
    expect(urls.sort(), section).toEqual([...destinations].sort())
  }
  for (const { slug, name, publicUrl } of products) {
    const entry = main.locator(`[data-section="products"] #${slug}`)
    await expect(entry.locator(`a[href="/products/${slug}"]`)).toHaveAccessibleName(new RegExp(name, 'i'))
    await expect(entry.getByRole('heading', { level: 3, name, exact: true })).toBeVisible()
    await expect(entry.getByText(findProduct(slug)!.summary, { exact: true })).toBeVisible()
    await expect(entry.getByText(publicUrl ? 'Public product' : 'On request', { exact: true })).toBeVisible()
  }
  for (const { slug } of services) {
    const directory = main.locator('[data-section="services"]')
    const { name, fit } = findService(slug)!
    await expect(directory.locator(`a[href="/services/${slug}"]`)).toHaveAccessibleName(new RegExp(name, 'i'))
    await expect(directory.getByRole('heading', { level: 3, name, exact: true })).toBeVisible()
    await expect(directory.getByText(fit, { exact: true })).toBeVisible()
  }
  await expect(main.locator('[data-section="services"]')).not.toContainText(/Consulting|Workshops/)
  const discuss = main.getByRole('link', { name: 'Discuss a project', exact: true })
  for (const link of await discuss.all()) await expect(link).toHaveAttribute('href', '/start')
  await expect(main.locator('#start').getByRole('link', { name: 'Discuss a project', exact: true })).toBeVisible()
  await expect(main.getByTestId('brief-send')).toHaveCount(0)
  await expect(main.locator('#start form')).toHaveCount(0)
  await discuss.first().click()
  await expect(page).toHaveURL(url => url.pathname === '/start')
  await expect(page.getByTestId('brief-send')).toBeVisible()
  await expect(page.getByRole('form').getByRole('link', { name: 'hi@ybxlabs.com' })).toHaveAttribute('href', 'mailto:hi@ybxlabs.com')
})

async function editorialPage(page: Page, path: string, article: { name: string, lead: string }, sections: { heading: string, paragraphs: string[] }[]) {
  expect((await page.goto(path))?.status(), path).toBe(200)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1, name: article.name, exact: true })).toBeVisible()
  await expect(main.getByText(article.lead, { exact: true })).toBeVisible()
  for (const { heading, paragraphs } of sections) {
    await expect(main.getByRole('heading', { level: 2, name: heading, exact: true })).toBeVisible()
    for (const paragraph of paragraphs) {
      const shown = main.getByText(plainText(paragraph), { exact: true })
      await expect(shown).toBeVisible()
      for (const token of parseInline(paragraph)) {
        if (token.type === 'link') await expect(shown.getByRole('link', { name: token.text, exact: true })).toHaveAttribute('href', token.href)
      }
    }
  }
  return main
}

async function visibleLink(main: Locator, href: string) {
  const link = main.locator(`a[href="${href}"]`).first()
  await expect(link).toBeVisible()
  await expect(link).toHaveAccessibleName(/\S/)
}

for (const { slug, name, publicUrl } of products) {
  test(`/products/${slug} explains ${name} and how to get it, in the server HTML`, async ({ page }) => {
    const product = findProduct(slug)!
    const main = await editorialPage(page, `/products/${slug}`, product, product.sections)
    await expect(main.getByText(publicUrl ? 'Public product' : 'Available on request', { exact: true })).toBeVisible()
    for (const action of product.actions) {
      const links = main.getByRole('link', { name: action.label, exact: true })
      await expect(links.first()).toBeVisible()
      // The primary action also appears after the article. Both must work.
      for (const link of await links.all()) await expect(link).toHaveAttribute('href', action.href)
    }
    if (publicUrl) await visibleLink(main, publicUrl)
    else {
      await visibleLink(main, `/start?interest=${slug}`)
      await expect(main.getByText('Public site', { exact: true })).toHaveCount(0)
    }
    const exhibit = product.exhibit
    if (exhibit.kind === 'workspace') await expectWorkspaceScreen(page, 'workspace')
    else {
      const figure = main.getByRole('figure')
      for (const text of [exhibit.label, exhibit.title, exhibit.caption]) await expect(figure.getByText(text, { exact: true })).toBeVisible()
      if (exhibit.kind === 'request') {
        await expect(figure.getByText(exhibit.endpoint, { exact: true })).toBeVisible()
        await expect(figure.locator('pre')).toHaveText(exhibit.body)
      }
      else {
        if (exhibit.kind === 'trace') await expect(figure).toContainText(exhibit.passage, { useInnerText: true })
        await expect(figure.getByRole('listitem')).toHaveCount(exhibit.steps.length)
        for (const step of exhibit.steps) await expect(figure.getByText(step.detail, { exact: true })).toBeVisible()
      }
    }
  })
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
  test(`/services/${slug} explains the work and links to the right project preset in server HTML`, async ({ page }) => {
    const service = findService(slug)!
    const main = await editorialPage(page, `/services/${slug}`, service, [service.scope, service.decisions, service.handover])
    const example = service.example
    const figure = main.getByRole('figure')
    for (const text of ['Illustrative example', example.title, example.context]) {
      await expect(figure.getByText(text, { exact: true })).toBeVisible()
    }
    const details = exampleDetails(example)
    expect(details.length, slug).toBeGreaterThan(1)
    for (const text of details) await expect(figure).toContainText(text, { useInnerText: true })
    await expect(main.getByText(service.briefNote, { exact: true })).toBeVisible()
    await visibleLink(main, `/start?interest=${slug}`)
    if (service.shownBy) await visibleLink(main, `/products/${service.shownBy}`)
  })
}

for (const path of ['/', '/products/flavorgpt']) {
  test(`${path}: the native annotation swaps real screens and explains who controls model access`, async ({ page }) => {
    await page.goto(path)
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
}

import type { Page } from '@playwright/test'
import { workspaceNote } from '../../../content'
import { expect } from './helpers'

export const annotationQuestion = 'Who controls which models are available?'

export function workspaceAnnotation(page: Page) {
  const note = page.locator('details[data-workspace-note]')
  return { note, summary: note.locator(':scope > summary') }
}

/** Match the selected responsive asset, not a blurred placeholder or a caption. */
export async function expectWorkspaceScreen(page: Page, active: 'workspace' | 'admin') {
  const figure = page.locator('.workspace-figure')
  const inactive = active === 'workspace' ? 'admin' : 'workspace'
  const selected = `[data-screen="${active}"]`
  await expect(figure.locator(selected)).toBeVisible()
  await expect(figure.locator(`[data-screen="${inactive}"]`)).toBeAttached()
  await expect(figure.locator(`[data-screen="${inactive}"]`)).toBeHidden()
  const image = figure.locator(`img${selected}, ${selected} img`)
  await expect(image).toBeVisible()
  await expect(image).toHaveAccessibleName(active === 'workspace' ? workspaceNote.workspaceAlt : workspaceNote.adminAlt)
  await image.scrollIntoViewIfNeeded()
  const master = active === 'workspace' ? 'chat' : 'admin-models'
  const narrow = await page.evaluate(() => matchMedia('(max-width: 41.99rem)').matches)
  const crop = `/img/flavorgpt-${master}-${narrow ? 'mobile' : 'detail'}-`
  await expect.poll(() => image.evaluate((img: HTMLImageElement) =>
    img.complete && img.naturalWidth > 1 && img.naturalHeight > 1 ? new URL(img.currentSrc).pathname : ''),
  ).toContain(crop)
}

/**
 * The second half of the data module (see content/index.ts): long texts that
 * only one kind of page needs. Importing them from here, and not from
 * content/index.ts, keeps them out of every other page's download.
 */
import { legalBodies } from './legal/bodies'
import { roleBodies } from './role-bodies'
import type { Block } from './types'

export function findRoleBody(slug: string): Block[] | undefined {
  return roleBodies[slug]
}

export function findLegalBody(slug: string): Block[] | undefined {
  return legalBodies[slug]
}

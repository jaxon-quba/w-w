import type { Block } from '../types'
import { body as privacyPolicy } from './privacy-policy'
import { body as refundPolicy } from './refund-policy'
import { body as termsConditions } from './terms-conditions'

/** The text of each policy, by slug. Imported only by the policy pages, so it is not loaded anywhere else. */
export const legalBodies: Record<string, Block[]> = {
  'privacy-policy': privacyPolicy,
  'terms-conditions': termsConditions,
  'refund-policy': refundPolicy,
}

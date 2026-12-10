/** Keep an inquiry's service or product selected when following its article CTA. */
export function briefHref(interest?: string): string {
  return interest ? `/start?interest=${encodeURIComponent(interest)}` : '/start'
}

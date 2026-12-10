/**
 * The address this document was loaded from, with its query.
 *
 * A page that was rendered ahead of time starts up at the address it was
 * rendered for, without the visitor's query, and only then moves to the real
 * one. Code that runs in those first moments and needs the query (campaign
 * tags and preselected project interests) reads it here instead of from the address bar.
 */
export function loadedUrl(): URL {
  const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  try {
    return new URL(entry?.name || window.location.href)
  }
  catch {
    return new URL(window.location.href)
  }
}

declare module '#app' {
  interface PageMeta {
    /**
     * The surface a page opens on, when it is not the usual dark one. The
     * header uses it for its first paint; after that it reads the surface
     * underneath itself as the page scrolls.
     */
    headerSurface?: 'ink' | 'paper'
  }
}

export {}

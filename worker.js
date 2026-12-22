/**
 * Encore Frontend Worker
 * Handles SPA routing for static assets
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname

    // Serve static assets directly
    if (path.startsWith('/assets/') || path === '/favicon.svg' || path === '/robots.txt' || path === '/sitemap.xml' || path === '/manifest.json' || path === '/llms.txt') {
      return env.ASSETS.fetch(request)
    }

    // For all other routes, serve index.html (SPA routing)
    const indexRequest = new Request(new URL('/index.html', url.origin), request)
    return env.ASSETS.fetch(indexRequest)
  }
}

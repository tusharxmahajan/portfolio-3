import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Addresses the dev and preview servers would otherwise answer with the home page (vercel.json
// does the same once deployed): /classic and /dashboard, without their slash, go on to their
// pages; and /glass, the glass page's address before it became the home page, is the home page.
// (A case study's, /work/<slug>, is the home page's, with the case study open over it.)
const ROUTES = [
  [/^\/(classic|dashboard)(?=$|\?)/, '/$1/'],
  [/^\/glass\/?(?=$|\?)/, '/'],
]

function pageRoutes() {
  const toPage = (req, _res, next) => {
    const route = ROUTES.find(([from]) => from.test(req.url))
    if (route) req.url = req.url.replace(...route)
    next()
  }
  return {
    name: 'page-routes',
    configureServer: (server) => void server.middlewares.use(toPage),
    configurePreviewServer: (server) => void server.middlewares.use(toPage),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pageRoutes()],
  build: {
    rolldownOptions: {
      // Three pages: the home page, the glass one (/); the classic portfolio (/classic/); and the
      // dashboard composition (/dashboard/).
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        classic: fileURLToPath(new URL('./classic/index.html', import.meta.url)),
        dashboard: fileURLToPath(new URL('./dashboard/index.html', import.meta.url)),
      },
    },
  },
})

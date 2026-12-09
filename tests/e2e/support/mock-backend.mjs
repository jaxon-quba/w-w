// A stand-in for the company backend during browser tests.
// It accepts the website's inquiry webhook and remembers what it was sent.
//   POST /hooks/inquiries   store the request (body and headers)
//   GET  /received?email=x  the stored requests, optionally for one sender
//   GET  /health            readiness
import { createServer } from 'node:http'

const received = []

createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1')
  const json = (status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify(body))
  }

  if (request.method === 'GET' && url.pathname === '/health') return json(200, { ok: true })

  if (request.method === 'GET' && url.pathname === '/received') {
    const email = url.searchParams.get('email')
    return json(200, received.filter(item => !email || item.body?.contact?.email === email))
  }

  if (request.method === 'POST' && url.pathname === '/hooks/inquiries') {
    let raw = ''
    request.on('data', (chunk) => { raw += chunk })
    request.on('end', () => {
      try {
        received.push({ raw, body: JSON.parse(raw), headers: request.headers })
      }
      catch {
        return json(400, { ok: false })
      }
      json(200, { ok: true })
    })
    return
  }

  json(404, { ok: false })
}).listen(Number(process.env.PORT ?? 4010), '127.0.0.1')

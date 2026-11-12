import mongoose from 'mongoose'
import { env } from './env.js'

// Node's c-ares resolver (dns.resolveSrv / resolveTxt) gets ECONNREFUSED on
// some Windows networks even when the OS resolver and HTTPS DNS work. Do not
// force dns.setServers() to 8.8.8.8/1.1.1.1 — those UDP queries are also
// refused here. Expand mongodb+srv:// via DNS-over-HTTPS instead, then let
// mongoose connect with ordinary hostnames (dns.lookup / getaddrinfo).

const DOH_ENDPOINTS = [
  'https://cloudflare-dns.com/dns-query',
  'https://dns.google/resolve',
]

async function dohLookup(name, type) {
  let lastError
  for (const endpoint of DOH_ENDPOINTS) {
    try {
      const url = `${endpoint}?name=${encodeURIComponent(name)}&type=${type}`
      const res = await fetch(url, { headers: { accept: 'application/dns-json' } })
      if (!res.ok) {
        lastError = new Error(`DoH ${type} lookup failed (${res.status}) for ${name}`)
        continue
      }
      const json = await res.json()
      const answers = json.Answer ?? []
      if (answers.length > 0) return answers
      lastError = new Error(`DoH ${type} lookup returned no records for ${name}`)
    } catch (err) {
      lastError = err
    }
  }
  throw lastError ?? new Error(`DoH ${type} lookup failed for ${name}`)
}

function stripQuotes(value) {
  return String(value).replace(/^"+|"+$/g, '')
}

export async function expandSrvMongoUri(mongoUri) {
  if (!mongoUri.startsWith('mongodb+srv://')) return mongoUri

  const parsed = new URL(mongoUri.replace(/^mongodb\+srv:/, 'https:'))
  const hostname = parsed.hostname

  const srvAnswers = await dohLookup(`_mongodb._tcp.${hostname}`, 'SRV')
  const hosts = srvAnswers
    .filter((a) => a.type === 33 || String(a.data).includes(' '))
    .map((a) => {
      const parts = String(a.data).trim().split(/\s+/)
      const port = parts[2]
      const host = parts[3].replace(/\.$/, '')
      return `${host}:${port}`
    })

  if (hosts.length === 0) {
    throw new Error(`No SRV hosts found for ${hostname}`)
  }

  const params = new URLSearchParams(parsed.search)
  try {
    const txtAnswers = await dohLookup(hostname, 'TXT')
    for (const answer of txtAnswers) {
      const txt = stripQuotes(answer.data)
      const txtParams = new URLSearchParams(txt)
      for (const [key, value] of txtParams) {
        if (!params.has(key)) params.set(key, value)
      }
    }
  } catch {
    // TXT is optional; Atlas still works with tls + authSource defaults.
  }

  if (!params.has('tls') && !params.has('ssl')) params.set('tls', 'true')
  if (!params.has('authSource')) params.set('authSource', 'admin')

  const auth =
    parsed.username || parsed.password
      ? `${encodeURIComponent(parsed.username)}:${encodeURIComponent(parsed.password)}@`
      : ''
  const pathname = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '/'
  const query = params.toString()

  return `mongodb://${auth}${hosts.join(',')}${pathname}${query ? `?${query}` : ''}`
}

export async function connectDb() {
  mongoose.set('strictQuery', true)
  const uri = await expandSrvMongoUri(env.mongoUri)
  await mongoose.connect(uri, { family: 4 })
  console.log(`[db] connected to ${uri.replace(/\/\/.*@/, '//***:***@')}`)
}

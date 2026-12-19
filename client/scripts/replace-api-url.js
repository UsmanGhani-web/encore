import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const apiUrl = process.env.VITE_API_URL || 'https://encore-backend-production-3d6bc21e.up.railway.app/api'

console.log(`[Build] Replacing API URL with: ${apiUrl}`)

const apiFilePath = path.join(__dirname, '..', 'src', 'lib', 'api.js')
let apiContent = fs.readFileSync(apiFilePath, 'utf-8')

// Replace the environment variable line with the actual URL
apiContent = apiContent.replace(
  /const configuredApiUrl = \(import\.meta\.env\.VITE_API_URL \?\? 'http:\/\/localhost:4000\/api'\)\.replace\(\/\-\//g, ''\)/,
  `const configuredApiUrl = ('${apiUrl}').replace(/\\/+$/, '')`
)

fs.writeFileSync(apiFilePath, apiContent, 'utf-8')
console.log('[Build] API URL replaced successfully')

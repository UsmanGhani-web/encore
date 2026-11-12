import { Worker } from 'node:worker_threads'
new Worker(process.argv[1] ?? import.meta.url, { execArgv: [] })
  .on('message', () => console.log('WORKER_OK'))
  .on('error', (e) => console.error('WORKER_ERR', e.message))
setTimeout(() => process.exit(0), 1000)

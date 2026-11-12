const { Worker } = require('node:worker_threads')
const workerPath = process.argv[1] || __dirname + '\\probe_worker.js'
new Worker(workerPath, { execArgv: [] })
  .on('message', () => console.log('WORKER_OK'))
  .on('error', (e) => console.error('WORKER_ERR', e.message))
setTimeout(() => process.exit(0), 1000)

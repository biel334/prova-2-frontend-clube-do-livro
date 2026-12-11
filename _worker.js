import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bootstrap from './bootstrap/app.js'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

/** Entrypoint de fila. Unidade de execução: Job, em app/Jobs. Um container por fila: node _worker.js --queue=<fila> */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
program
    .name('worker')
    .requiredOption('--queue <queue>', 'Fila do RabbitMQ que este worker consome')
    .parse(process.argv)

const { queue } = program.opts()
const jobs = await loadJobs(path.join(__dirname, 'app', 'Jobs'))
const jobsOfQueue = Object.values(jobs).filter((job) => job.queue === queue).map((job) => job.name)

console.log(`Worker da fila "${queue}". Jobs desta fila: ${jobsOfQueue.join(', ') || 'nenhum'}`)

const shutdown = async () => {
    await rabbit.close()
    process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

await rabbit.consume(queue, async (message) => {
    const parsed = (() => {
        try {
            return JSON.parse(message.content.toString())
        } catch {
            return null
        }
    })()

    const job = jobs[parsed?.job]

    if (!job) {
        console.error(`Job desconhecido na fila ${queue}: ${parsed?.job}`)
        return
    }

    const startedAt = Date.now()
    try {
        await job.handle(parsed.payload ?? {})
        console.log(`[${queue}] ${job.name} OK em ${Date.now() - startedAt} ms · payload=${JSON.stringify(parsed.payload)}`)
    } catch (error) {
        console.error(`[${queue}] ${job.name} FALHOU:`, error.message)
    }
})

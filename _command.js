import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bootstrap from './bootstrap/app.js'
import loadCommands from './utils/loadCommands.js'

/** Entrypoint de terminal. Unidade de execução: Command, em app/Commands. Ex.: node _command.js migrate */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
program.name('command').description('Comandos da aplicação (migrate, seed, reindex...)')

await loadCommands(path.join(__dirname, 'app', 'Commands'), program)

await program.parseAsync(process.argv)

import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import { ensureMigrationsTable, executedMigrations } from '../../utils/migrationUtils.js'
import { sleep } from '../../utils/sleep.js'
import { createCommand } from '../../utils/command.js'
import CONSTANTS from '../../bootstrap/config.js'

/** Espera o Postgres aceitar conexões (o container pode estar subindo ainda) */
const waitForPostgres = async (attempt = 1) => {
    try {
        await postgres.query('SELECT 1')
    } catch (error) {
        if (attempt >= 30) {
            throw error
        }
        console.log(`Aguardando o Postgres (${attempt}/30)...`)
        await sleep(2)
        await waitForPostgres(attempt + 1)
    }
}

export default createCommand({
    name: 'migrate',
    description: 'Cria as tabelas (users, books, clubs, club_user, messages) executando as migrations pendentes',
    handle: async () => {
        await waitForPostgres()
        await ensureMigrationsTable(postgres)

        const folder = path.join(CONSTANTS.DIR, 'database', 'migrations')
        const files = (await fs.readdir(folder)).filter((file) => file.endsWith('.js')).sort()
        const executed = await executedMigrations(postgres)
        const pending = files.filter((file) => !executed.includes(file))

        if (pending.length === 0) {
            console.log('Nenhuma migration pendente.')
            await postgres.close()
            return
        }

        const { rows } = await postgres.query('SELECT COALESCE(MAX(batch), 0) + 1 AS batch FROM migrations')
        const batch = rows[0].batch

        for (const file of pending) {
            const migration = await import(pathToFileURL(path.join(folder, file)).href)
            await postgres.query('BEGIN')
            try {
                await migration.up(postgres)
                await postgres.query('INSERT INTO migrations (name, batch) VALUES ($1, $2)', [file, batch])
                await postgres.query('COMMIT')
                console.log(`✓ ${file}`)
            } catch (error) {
                await postgres.query('ROLLBACK')
                await postgres.close()
                throw error
            }
        }

        console.log('Migrations finalizadas.')
        await postgres.close()
    }
})

import bcrypt from 'bcrypt'
import postgres from '../../database/connections/postgres.js'
import { createCommand } from '../../utils/command.js'
import { users, books, clubs, memberships, messages } from '../../database/seeds/data.js'

/** Insere ou reaproveita (ON CONFLICT) e devolve o id */
const upsertUser = async ({ name, email, password }) => {
    const hash = await bcrypt.hash(password, 10)
    const { rows } = await postgres.query(
        `INSERT INTO users (name, email, password) VALUES ($1, $2, $3)
         ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [name, email, hash]
    )
    return rows[0].id
}

const upsertClub = async ({ name, description, current_book }) => {
    const { rows } = await postgres.query(
        `INSERT INTO clubs (name, description, current_book) VALUES ($1, $2, $3)
         ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
         RETURNING id`,
        [name, description, current_book]
    )
    return rows[0].id
}

export default createCommand({
    name: 'seed',
    description: 'Popula todas as entidades (users com bcrypt, books, clubs, a pivô club_user e mensagens)',
    handle: async () => {
        await postgres.query('BEGIN')
        try {
            const userIds = []
            for (const user of users) {
                userIds.push(await upsertUser(user))
            }
            console.log(`✓ ${userIds.length} usuários (login: teste@exemplo.com / 123456)`)

            const clubIds = []
            for (const club of clubs) {
                clubIds.push(await upsertClub(club))
            }
            console.log(`✓ ${clubIds.length} clubes`)

            for (const [userIndex, clubIndexes] of memberships) {
                for (const clubIndex of clubIndexes) {
                    await postgres.query(
                        'INSERT INTO club_user (id_user, id_club) VALUES ($1, $2) ON CONFLICT (id_user, id_club) DO NOTHING',
                        [userIds[userIndex], clubIds[clubIndex]]
                    )
                }
            }
            console.log('✓ participações (N×N club_user)')

            const { rows } = await postgres.query('SELECT COUNT(*)::int AS total FROM books WHERE id_user = $1', [userIds[0]])
            if (rows[0].total === 0) {
                for (const [index, book] of books.entries()) {
                    const owner = userIds[index % 3]
                    await postgres.query(
                        'INSERT INTO books (id_user, title, author, year, status) VALUES ($1, $2, $3, $4, $5)',
                        [owner, book.title, book.author, book.year, book.status]
                    )
                }
            }
            console.log('✓ livros (1×N books → users)')

            const { rows: messageRows } = await postgres.query('SELECT COUNT(*)::int AS total FROM messages')
            if (messageRows[0].total === 0) {
                for (const [index, [clubIndex, userIndex, text]] of messages.entries()) {
                    await postgres.query(
                        `INSERT INTO messages (id_club, id_user, text, sent_at) VALUES ($1, $2, $3, NOW() - ($4 || ' minutes')::interval)`,
                        [clubIds[clubIndex], userIds[userIndex], text, String((messages.length - index) * 5)]
                    )
                }
            }
            console.log('✓ mensagens do chat')

            await postgres.query('COMMIT')
            console.log('Seed concluída. Rode o reindex para popular o Elasticsearch.')
        } catch (error) {
            await postgres.query('ROLLBACK')
            await postgres.close()
            throw error
        }
        await postgres.close()
    }
})

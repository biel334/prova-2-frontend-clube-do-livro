export async function up(db) {
    await db.query(`
        CREATE TABLE messages (
            id SERIAL PRIMARY KEY,
            id_club INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            text TEXT NOT NULL,
            sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query('CREATE INDEX messages_id_club_sent_at_index ON messages (id_club, sent_at)')
}

export async function down(db) {
    await db.query('DROP TABLE messages')
}

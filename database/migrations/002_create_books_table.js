export async function up(db) {
    await db.query(`
        CREATE TABLE books (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            title VARCHAR(200) NOT NULL,
            author VARCHAR(160) NOT NULL,
            year INTEGER,
            status VARCHAR(20) NOT NULL DEFAULT 'quero-ler',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query('CREATE INDEX books_id_user_index ON books (id_user)')
}

export async function down(db) {
    await db.query('DROP TABLE books')
}

export async function ensureMigrationsTable(db) {
    await db.query(`
        CREATE TABLE IF NOT EXISTS migrations (
            id SERIAL PRIMARY KEY,
            name TEXT UNIQUE NOT NULL,
            batch INT NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function executedMigrations(db) {
    const { rows } = await db.query('SELECT name FROM migrations ORDER BY id ASC')
    return rows.map((row) => row.name)
}

// Pivô da N×N users ↔ clubs
export async function up(db) {
    await db.query(`
        CREATE TABLE club_user (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            id_club INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (id_user, id_club)
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE club_user')
}

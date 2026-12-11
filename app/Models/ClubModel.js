import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Clube de leitura: é a "sala" do chat (N×N com users pela pivô club_user) */
const ClubModel = sequelize.define('ClubModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    current_book: { type: DataTypes.STRING(200), allowNull: true }
}, {
    tableName: 'clubs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default ClubModel

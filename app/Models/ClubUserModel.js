import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Pivô da N×N: quem participa de qual clube */
const ClubUserModel = sequelize.define('ClubUserModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    id_club: { type: DataTypes.INTEGER, allowNull: false }
}, {
    tableName: 'club_user',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
})

export default ClubUserModel

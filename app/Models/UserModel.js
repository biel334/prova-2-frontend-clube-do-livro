import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const UserModel = sequelize.define('UserModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    password: { type: DataTypes.TEXT, allowNull: false },
    picture: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    // A senha nunca sai: só quem pede o escopo "withPassword" (o login) recebe o hash
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: { include: ['password'] } } }
})

export default UserModel

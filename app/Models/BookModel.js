import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Livro da estante de um usuário (1×N: users → books) */
const BookModel = sequelize.define('BookModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(200), allowNull: false },
    author: { type: DataTypes.STRING(160), allowNull: false },
    year: { type: DataTypes.INTEGER, allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'quero-ler' }
}, {
    tableName: 'books',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default BookModel

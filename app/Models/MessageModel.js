import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Mensagem do chat de um clube: quem grava é o SaveMessageJob (worker da fila save-message) */
const MessageModel = sequelize.define('MessageModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_club: { type: DataTypes.INTEGER, allowNull: false },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    sent_at: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: 'messages',
    timestamps: false
})

export default MessageModel

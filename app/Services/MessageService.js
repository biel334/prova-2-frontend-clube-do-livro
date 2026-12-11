import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'

/** Mensagens do chat: quem grava é o SaveMessageJob (worker); quem lê é o Controller do histórico e a Tool do MCP */
const MessageService = {
    async save({ roomId, userId, text, sentAt }) {
        const message = await MessageModel.create({
            id_club: roomId,
            id_user: userId,
            text: String(text).slice(0, 1000),
            sent_at: new Date(sentAt ?? Date.now())
        })
        return message.toJSON()
    },

    /** As últimas mensagens de um clube, devolvidas da mais antiga para a mais nova (ordem de leitura) */
    async latest(clubId, limit = 30) {
        const messages = await MessageModel.findAll({
            where: { id_club: clubId },
            include: [{ model: UserModel, as: 'user', attributes: ['id', 'name'] }],
            order: [['sent_at', 'DESC'], ['id', 'DESC']],
            limit
        })
        return messages.reverse().map((message) => ({
            id: message.id,
            roomId: message.id_club,
            userId: message.id_user,
            name: message.user?.name ?? 'usuário removido',
            text: message.text,
            sentAt: new Date(message.sent_at).getTime()
        }))
    }
}

export default MessageService

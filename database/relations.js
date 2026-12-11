import UserModel from '../app/Models/UserModel.js'
import BookModel from '../app/Models/BookModel.js'
import ClubModel from '../app/Models/ClubModel.js'
import ClubUserModel from '../app/Models/ClubUserModel.js'
import MessageModel from '../app/Models/MessageModel.js'

export default function initRelations() {
    // 1×N: um usuário tem muitos livros na estante
    UserModel.hasMany(BookModel, { foreignKey: 'id_user', as: 'books' })
    BookModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })

    // N×N: usuários ↔ clubes, pela pivô club_user
    UserModel.belongsToMany(ClubModel, { through: ClubUserModel, foreignKey: 'id_user', otherKey: 'id_club', as: 'clubs' })
    ClubModel.belongsToMany(UserModel, { through: ClubUserModel, foreignKey: 'id_club', otherKey: 'id_user', as: 'members' })

    // Mensagens: de um clube, escritas por um usuário
    MessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })
    MessageModel.belongsTo(ClubModel, { foreignKey: 'id_club', as: 'club' })
}

import UserService from '../../../Services/UserService.js'
import respondError from '../../../../utils/respondError.js'

/** GET /me: quem sou eu? O id vem do token do cookie (request.userId), nunca da URL */
export default async function GetMeController(request, response) {
    try {
        return response.json(await UserService.findById(request.userId))
    } catch (error) {
        return respondError(response, error)
    }
}

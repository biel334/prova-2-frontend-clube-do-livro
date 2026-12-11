import PictureService from '../../../Services/PictureService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { imagesUploaded } from '../../../../utils/metrics.js'

/** POST /me/picture (multipart/form-data, campo "image"): o VerifyImageMiddleware já validou a extensão */
export default async function UploadPictureController(request, response) {
    try {
        const user = await PictureService.save(request.userId, request.files.image)
        await CacheService.invalidate('users')
        imagesUploaded.inc()
        return response.status(200).json(user)
    } catch (error) {
        return respondError(response, error)
    }
}

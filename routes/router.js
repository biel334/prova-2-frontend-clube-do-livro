import express, { Router } from 'express'
import fileUpload from 'express-fileupload'

import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import VerifyImageMiddleware from '../app/Http/Middlewares/VerifyImageMiddleware.js'

import MetricsController from '../app/Http/Controllers/MetricsController.js'
import NotFoundController from '../app/Http/Controllers/NotFoundController.js'
import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import CreateUserController from '../app/Http/Controllers/Users/CreateUserController.js'
import ListUsersController from '../app/Http/Controllers/Users/ListUsersController.js'
import GetUserController from '../app/Http/Controllers/Users/GetUserController.js'
import GetMeController from '../app/Http/Controllers/Me/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/Me/UpdateMeController.js'
import DeleteMeController from '../app/Http/Controllers/Me/DeleteMeController.js'
import UploadPictureController from '../app/Http/Controllers/Me/UploadPictureController.js'
import GetPictureController from '../app/Http/Controllers/Me/GetPictureController.js'
import ListMyBooksController from '../app/Http/Controllers/Me/ListMyBooksController.js'
import CreateMyBookController from '../app/Http/Controllers/Me/CreateMyBookController.js'
import UpdateMyBookController from '../app/Http/Controllers/Me/UpdateMyBookController.js'
import DeleteMyBookController from '../app/Http/Controllers/Me/DeleteMyBookController.js'
import ListMyClubsController from '../app/Http/Controllers/Me/ListMyClubsController.js'
import JoinClubsController from '../app/Http/Controllers/Me/JoinClubsController.js'
import LeaveClubController from '../app/Http/Controllers/Me/LeaveClubController.js'
import ListClubsController from '../app/Http/Controllers/Clubs/ListClubsController.js'
import GetClubController from '../app/Http/Controllers/Clubs/GetClubController.js'
import CreateClubController from '../app/Http/Controllers/Clubs/CreateClubController.js'
import UpdateClubController from '../app/Http/Controllers/Clubs/UpdateClubController.js'
import DeleteClubController from '../app/Http/Controllers/Clubs/DeleteClubController.js'
import ListClubMessagesController from '../app/Http/Controllers/Clubs/ListClubMessagesController.js'
import SearchUsersController from '../app/Http/Controllers/Search/SearchUsersController.js'

/**
 * Rotas da API. Não têm prefixo: o navegador chama /api/..., e o Nginx remove o /api antes de repassar ao Node.
 */
const router = Router()

router.use(MetricsMiddleware)

/** Só o Prometheus (data-network) chega aqui. Fica antes do AuthMiddleware; o Nginx bloqueia /api/metrics */
router.get('/metrics', MetricsController)

router.use(ParseCookiesMiddleware)
router.use(express.json())
router.use(express.urlencoded({ extended: true }))
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }))

/** ===== Públicas: as ÚNICAS sem token ===== */
router.post('/login', LoginController)
router.post('/users', CreateUserController)

/** ===== Daqui para baixo, tudo exige o cookie auth_token ===== */
router.use(AuthMiddleware)

/** Usuários (entidade 1) */
router.get('/users', ListUsersController)
router.get('/users/:id', GetUserController)

/** API Contextual: o usuário é SEMPRE o do token */
router.get('/me', GetMeController)
router.put('/me', UpdateMeController)
router.delete('/me', DeleteMeController)
router.post('/me/picture', VerifyImageMiddleware, UploadPictureController)
router.get('/me/picture', GetPictureController)

/** Estante (entidade 2, 1×N com o usuário) */
router.get('/me/books', ListMyBooksController)
router.post('/me/books', CreateMyBookController)
router.put('/me/books/:id', UpdateMyBookController)
router.delete('/me/books/:id', DeleteMyBookController)

/** Participação em clubes (a N×N, pela pivô club_user) */
router.get('/me/clubs', ListMyClubsController)
router.post('/me/clubs', JoinClubsController)
router.delete('/me/clubs/:id', LeaveClubController)

/** Clubes (entidade 3, CRUD completo) */
router.get('/clubs', ListClubsController)
router.post('/clubs', CreateClubController)
router.get('/clubs/:id', GetClubController)
router.put('/clubs/:id', UpdateClubController)
router.delete('/clubs/:id', DeleteClubController)
router.get('/clubs/:id/messages', ListClubMessagesController)

/** Busca (Elasticsearch) */
router.get('/search/users', SearchUsersController)

router.use(NotFoundController)

export default router

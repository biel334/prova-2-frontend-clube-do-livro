import express from 'express'
import bootstrap from './bootstrap/app.js'
import router from './routes/router.js'

/** Entrypoint HTTP. Unidade de execução: Controller (+ Middleware), em app/Http */
bootstrap()

const web = express()
web.disable('x-powered-by')
web.set('trust proxy', true)
web.use('/', router)

const port = Number(process.env.NODE_WEB_PORT ?? 3000)

web.listen(port, () => console.log(`nodeweb ouvindo na porta ${port}`))

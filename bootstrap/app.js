import dotenv from 'dotenv'
import initRelations from '../database/relations.js'

/** Inicializador comum aos 5 entrypoints: variáveis de ambiente e relacionamentos dos Models */
export default function bootstrap() {
    dotenv.config({ quiet: true })
    initRelations()
}

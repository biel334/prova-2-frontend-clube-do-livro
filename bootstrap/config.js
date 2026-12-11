import path from 'node:path'

const CONSTANTS = Object.freeze({
    DIR: process.cwd(),
    STORAGE_DIR: path.join(process.cwd(), 'storage'),
    PICTURES_DIR: path.join(process.cwd(), 'storage', 'pictures'),
    JWT_EXPIRES_IN_SECONDS: 60 * 60 * 2,
    CACHE_TTL_SECONDS: 60
})

export default CONSTANTS

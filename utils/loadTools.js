import { loadModules, indexByName } from './loadModules.js'

/** app/Tools/*.js → [Tool, ...] */
export default async function loadTools(toolsPath) {
    return Object.values(indexByName(await loadModules(toolsPath), 'Tool'))
}

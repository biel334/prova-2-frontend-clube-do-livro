/**
 * Fábrica de Command (unidade do _command.js).
 * name: o que se digita no terminal (node _command.js migrate). handle(): faz o trabalho chamando Services.
 */
export function createCommand({ name, description = '', handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }
    if (typeof handle !== 'function') {
        throw new Error(`Command ${name} precisa receber um handle() válido.`)
    }
    return { name, description, handle }
}

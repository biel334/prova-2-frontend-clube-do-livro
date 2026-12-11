/**
 * Fábrica de Tool (unidade do _mcp.js).
 * description é o "prompt" da Tool: quando usar, quando NÃO usar e o que devolve.
 * input: schema zod (cada argumento com .describe()). handle(args): a Tool só enxerga os argumentos.
 */
export function createTool({ name, description, input = {}, handle }) {
    if (!name || typeof name !== 'string' || !/^[a-z0-9_]+$/.test(name)) {
        throw new Error('Tool precisa de um name válido em snake_case.')
    }
    if (!description || typeof description !== 'string') {
        throw new Error(`Tool ${name} precisa de uma description.`)
    }
    if (typeof handle !== 'function') {
        throw new Error(`Tool ${name} precisa receber um handle(args) válido.`)
    }
    return { name, description, input, handle }
}

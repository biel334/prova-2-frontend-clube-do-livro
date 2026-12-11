import { Command } from 'commander'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import bootstrap from './bootstrap/app.js'
import loadTools from './utils/loadTools.js'

/** Entrypoint MCP. Unidade de execução: Tool, em app/Tools. A IA conecta em http://localhost:3003/mcp */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
program
    .name('mcp')
    .option('--port <port>', 'Porta do servidor MCP', '3003')
    .parse(process.argv)

const { port } = program.opts()
const tools = await loadTools(path.join(__dirname, 'app', 'Tools'))

/** O entrypoint só repassa name, description e input de cada Tool para o SDK */
const createServer = () => {
    const server = new McpServer({ name: 'clube-do-livro', version: '1.0.0' })

    for (const tool of tools) {
        server.registerTool(tool.name, { description: tool.description, inputSchema: tool.input }, async (args) => {
            try {
                const result = await tool.handle(args)
                return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
            } catch (error) {
                console.error(`Erro na Tool ${tool.name}:`, error)
                return { isError: true, content: [{ type: 'text', text: `Erro ao executar ${tool.name}: ${error.message}` }] }
            }
        })
    }
    return server
}

const app = express()
app.use(express.json())

/** Sem sessão: cada POST /mcp é uma chamada JSON-RPC independente */
app.post('/mcp', async (request, response) => {
    const server = createServer()
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })

    response.on('close', () => {
        transport.close()
        server.close()
    })

    await server.connect(transport)
    await transport.handleRequest(request, response, request.body)
})

app.all('/mcp', (request, response) => {
    response.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Método não permitido' }, id: null })
})

app.listen(Number(port), () => console.log(`MCP pronto com ${tools.length} Tools (${tools.map((tool) => tool.name).join(', ')}) em http://0.0.0.0:${port}/mcp`))

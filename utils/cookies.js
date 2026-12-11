/** "a=1; auth_token=xyz" → { a: '1', auth_token: 'xyz' }. Usado pelo ParseCookiesMiddleware e pelo handshake do websocket */
export function parseCookies(header = '') {
    return String(header)
        .split(';')
        .map((part) => part.trim())
        .filter((part) => part.includes('='))
        .reduce((cookies, part) => {
            const index = part.indexOf('=')
            const name = part.slice(0, index).trim()
            const value = part.slice(index + 1).trim()
            return { ...cookies, [name]: decodeURIComponent(value) }
        }, {})
}

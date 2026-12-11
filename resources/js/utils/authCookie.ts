/**
 * O token vive SÓ no cookie auth_token (nada de localStorage, sessionStorage ou variável global).
 * O navegador o envia sozinho em toda requisição (withCredentials) e no handshake do websocket.
 */
const COOKIE_NAME = "auth_token"

export const saveAuthCookie = (token: string, maxAgeSeconds: number): void => {
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearAuthCookie = (): void => {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Strict`
}

const readAuthCookie = (): string | null => {
    const pair = document.cookie
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    return pair ? decodeURIComponent(pair.slice(COOKIE_NAME.length + 1)) : null
}

type JwtPayload = { id?: number; exp?: number }

/** Lê o "exp" do JWT (sem validar a assinatura: isso é trabalho do servidor) para não abrir tela com token vencido */
const readExpiration = (token: string): number | null => {
    try {
        const [, payload] = token.split(".")
        const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        const { exp }: JwtPayload = JSON.parse(json)
        return exp ?? null
    } catch {
        return null
    }
}

export const hasValidToken = (): boolean => {
    const token = readAuthCookie()
    if (!token) {
        return false
    }
    const exp = readExpiration(token)
    return exp !== null && exp * 1000 > Date.now()
}

/** "Sem token, sem tela": toda view (menos o login) chama isto antes de renderizar */
export const requireAuth = (): boolean => {
    if (hasValidToken()) {
        return true
    }
    clearAuthCookie()
    window.location.href = "/login"
    return false
}

export const logout = (): void => {
    clearAuthCookie()
    window.location.href = "/login"
}

import axios from "axios"
import { clearAuthCookie } from "../utils/authCookie"

/**
 * O ÚNICO cliente Axios da aplicação. baseURL "/api": o Nginx remove o prefixo e repassa ao Node.
 * withCredentials: o navegador manda o cookie auth_token sozinho (nada de cabeçalho Authorization montado à mão).
 */
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
})

/** Todo 401 (token ausente, inválido ou expirado) apaga o cookie e volta ao login */
clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const isUnauthorized = axios.isAxiosError(error) && error.response?.status === 401
        const isOnLogin = window.location.pathname.startsWith("/login")
        if (isUnauthorized && !isOnLogin) {
            clearAuthCookie()
            window.location.href = "/login"
        }
        return Promise.reject(error)
    }
)

export default clientApi

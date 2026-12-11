import { hasValidToken } from "../utils/authCookie"

// Página inicial: logado vai para a lista; sem token, para o login
window.location.replace(hasValidToken() ? "/users" : "/login")

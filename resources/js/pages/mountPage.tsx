import { StrictMode } from "react"
import type { ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { requireAuth } from "../utils/authCookie"
import "../../css/app.css"

type MountOptions = { isPublic?: boolean }

/** Monta a view no #root. Toda view (menos o login) confere o token ANTES de renderizar */
export function mountPage(element: ReactNode, { isPublic = false }: MountOptions = {}): void {
    const isAllowed = isPublic || requireAuth()
    const root = document.getElementById("root")

    if (!isAllowed || !root) {
        return
    }

    createRoot(root).render(<StrictMode>{element}</StrictMode>)
}

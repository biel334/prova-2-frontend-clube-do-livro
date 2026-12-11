import { createCrudApi } from "./createCrudApi"
import type { User, UserCreate } from "../types/models"

/** GET /users?page=&limit= (diretório de leitores, com cache) */
export const userApi = createCrudApi<User, UserCreate>("users")

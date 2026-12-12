import { Request } from "express"

export interface UserData {
    firstName: string
    lastName: string
    email: string
    password: string
}
export interface RegisterRequest extends Request {
    body: UserData
}
export interface LoginRequest extends Request {
    body: Pick<UserData, "email" | "password">
}

export interface AuthRequest extends Request {
    auth: {
        sub: number
        role: number
        id?: number
    }
}

export interface AuthCookie {
    accessToken: string
    refreshToken: string
}

export interface IRefreshTokenPayload {
    id: string
}

export interface ITenant {
    name: string
    address: string
}
export interface TenantRequest extends Request {
    body: ITenant
}

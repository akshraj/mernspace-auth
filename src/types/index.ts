import { Request } from "express"

export interface UserData {
    firstName: string
    lastName: string
    email: string
    password: string
    role: string
    tenantId?: number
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
        role: string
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

export interface TenantQueryParams {
    q: string
    perPage: number
    currentPage: number
}

export interface CreateUserRequest extends Request {
    body: UserData
}

export interface UserQueryParams {
    q: string
    perPage: number
    currentPage: number
    role: string
}

export interface LimitedUserData {
    firstName: string
    lastName: string
    role: string
    email: string
    tenantId: number
}

export interface UpdateUserRequest extends Request {
    body: LimitedUserData
}

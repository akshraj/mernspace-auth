import { NextFunction, Response } from "express"
import { validationResult } from "express-validator"
import { Logger } from "winston"
import createHttpError from "http-errors"
import { AuthRequest, LoginRequest, RegisterRequest } from "../types"
import { UserService } from "../services/UserService"
import { TokenService } from "../services/TokenService"
import { HashService } from "../services/HashService"
import { User } from "../entities/User"
import { JwtPayload } from "jsonwebtoken"
import { Roles } from "../constants"

export class AuthController {
    constructor(
        private userService: UserService,
        private tokenService: TokenService,
        private logger: Logger,
        private hashService: HashService,
    ) {
        this.userService = userService
        this.tokenService = tokenService
        this.logger = logger
    }
    async register(req: RegisterRequest, res: Response, next: NextFunction) {
        const { firstName, lastName, email, password } = req.body

        // validation
        const result = validationResult(req)
        if (!result.isEmpty()) {
            return res.status(400).json({
                errors: result.array(),
            })
        }

        this.logger.debug("New request to register a user", {
            firstName,
            lastName,
            email,
            password: "********",
        })
        try {
            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
                role: Roles.CUSTOMER,
            })
            this.logger.info("user has been registered", {
                userId: user.id,
                email: user.email,
            })

            const jwtPayload = {
                sub: String(user.id),
                role: user.role,
            }

            const accessToken = this.tokenService.getAccessToken(jwtPayload)

            // persist the refresh token
            const newRefreshToken =
                await this.tokenService.persistRefreshToken(user)

            const refreshToken = this.tokenService.getRefreshToken({
                ...jwtPayload,
                id: String(newRefreshToken.id),
            })

            res.cookie("accessToken", accessToken, {
                domain: "localhost",
                sameSite: "strict",
                maxAge: 1000 * 60 * 60, // 1 hour
                httpOnly: true,
            })
            res.cookie("refreshToken", refreshToken, {
                domain: "localhost",
                sameSite: "strict",
                maxAge: 1000 * 60 * 60 * 24, // 24 hour
                httpOnly: true,
            })
            res.status(201).json({ id: user.id })
        } catch (error) {
            next(error)
            return
        }
    }

    async login(req: LoginRequest, res: Response, next: NextFunction) {
        const { email, password } = req.body
        const result = validationResult(req)
        if (!result.isEmpty()) {
            return res.status(400).json({
                errors: result.array(),
            })
        }

        this.logger.debug("Login request", {
            email,
            password: "********",
        })

        try {
            const user = await this.userService.findByEmailWithPassword(email)

            if (!user) {
                const err = createHttpError(400, "email or password is invalid")
                next(err)
                return
            }

            const passwordMatch = await this.hashService.comparePassword(
                password,
                user.password,
            )

            if (!passwordMatch) {
                const err = createHttpError(400, "email or password is invalid")
                next(err)
                return
            }

            const jwtPayload = {
                sub: String(user.id),
                role: user.role,
            }

            await this.createTokens(jwtPayload, user, res)
            this.logger.info("user has been logged in", {
                userId: user.id,
                email: user.email,
            })
            res.json({ id: user.id })
        } catch (error) {
            next(error)
            return
        }
    }

    async self(req: AuthRequest, res: Response) {
        const user = await this.userService.findById(Number(req.auth.sub))
        res.json({ ...user, password: undefined })
    }

    async refresh(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const jwtPayload = {
                sub: String(req.auth.sub),
                role: req.auth.role,
            }
            // persist the refresh token

            const user = await this.userService.findById(Number(req.auth.sub))

            if (!user) {
                const err = createHttpError(
                    400,
                    "User with the token cound not find",
                )
                next(err)
                return
            }

            await this.createTokens(jwtPayload, user, res)

            // Delete old refresh token
            await this.tokenService.deleteRefreshToken(Number(req.auth.id))

            res.json({})
        } catch (error) {
            next(error)
            return
        }
    }

    async logout(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const isTokenValid = await this.tokenService.deleteRefreshToken(
                Number(req.auth.id),
            )
            this.logger.info("Refresh token has been deleted", {
                id: req.auth.id,
            })

            this.logger.info("User has been logout", {
                id: req.auth.sub,
            })

            res.clearCookie("accessToken")
            res.clearCookie("refreshToken")

            res.json({})
        } catch (error) {
            next(error)
            return
        }
    }

    async createTokens(payload: JwtPayload, user: User, res: Response) {
        const accessToken = this.tokenService.getAccessToken(payload)

        // persist the refresh token
        const newRefreshToken =
            await this.tokenService.persistRefreshToken(user)

        const refreshToken = this.tokenService.getRefreshToken({
            ...payload,
            id: String(newRefreshToken.id),
        })

        res.cookie("accessToken", accessToken, {
            domain: "localhost",
            sameSite: "strict",
            maxAge: 1000 * 60 * 60, // 1 hour
            httpOnly: true,
        })
        res.cookie("refreshToken", refreshToken, {
            domain: "localhost",
            sameSite: "strict",
            maxAge: 1000 * 60 * 60 * 24, // 24 hour
            httpOnly: true,
        })
    }
}

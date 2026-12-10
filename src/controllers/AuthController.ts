import { NextFunction, Response } from "express"
import { validationResult } from "express-validator"
import { Logger } from "winston"
import { sign } from "jsonwebtoken"
import { RegisterRequest } from "../types"
import { UserService } from "../services/UserService"
import { TokenService } from "../services/TokenService"

export class AuthController {
    constructor(
        private userService: UserService,
        private tokenService: TokenService,
        private logger: Logger,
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
            })
            this.logger.info("user has been registered", {
                userId: user.id,
                email: user.email,
            })

            const jwtPayload = {
                sub: String(user.id),
                role: user.role,
            }

            const accessToken = this.tokenService.getAccessToken({ jwtPayload })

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
}

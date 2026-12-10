import fs from "fs"
import { NextFunction, Response } from "express"
import { RegisterRequest } from "../types"
import { UserService } from "../services/UserService"
import { Logger } from "winston"
import { validationResult } from "express-validator"
import { sign } from "jsonwebtoken"
import path from "path"
import createHttpError from "http-errors"
import { Config } from "../config"

export class AuthController {
    constructor(
        private userService: UserService,
        private logger: Logger,
    ) {
        this.userService = userService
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
            let privateKey: Buffer

            try {
                privateKey = fs.readFileSync(
                    path.join(__dirname, "../../certs/private.pem"),
                )
            } catch (error) {
                const err = createHttpError(
                    500,
                    "Error while reading private key",
                )
                next(err)
                return
            }

            const jwtPayload = {
                sub: user.id,
                role: user.role,
            }

            const accessToken = sign(jwtPayload, privateKey, {
                algorithm: "RS256",
                expiresIn: "1h",
                issuer: "auth-service",
            })

            const refreshToken = sign(
                jwtPayload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    algorithm: "HS256",
                    expiresIn: "1y",
                    issuer: "auth-service",
                },
            )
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

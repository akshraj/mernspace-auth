import { NextFunction, Response } from "express"
import { RegisterRequest } from "../types"
import { UserService } from "../services/UserService"
import { Logger } from "winston"
import { validationResult } from "express-validator"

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
            res.status(201).json({ id: user.id })
        } catch (error) {
            next(error)
            return
        }
    }
}

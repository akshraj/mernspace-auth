import { NextFunction, Request, Response } from "express"
import { matchedData, validationResult } from "express-validator"
import { Logger } from "winston"
import createHttpError from "http-errors"
import { UserService } from "../services/UserService"
import { CreateUserRequest, UpdateUserRequest, UserQueryParams } from "../types"

export class UserController {
    constructor(
        private userService: UserService,
        private logger: Logger,
    ) {}
    async create(req: CreateUserRequest, res: Response, next: NextFunction) {
        const { firstName, lastName, email, password, tenantId, role } =
            req.body
        try {
            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
                role,
                tenantId: tenantId ? Number(tenantId) : null,
            })
            return res.status(201).json({ id: user.id })
        } catch (error) {
            next(error)
            return
        }
    }

    async getAll(req: Request, res: Response, next: NextFunction) {
        const validateQuery = matchedData<UserQueryParams>(req, {
            onlyValidData: true,
            locations: ["query"],
        })

        try {
            const [users, count] = await this.userService.getAll(validateQuery)

            this.logger.info("All users have fetched successfully", {
                currentPage: validateQuery.currentPage,
                perPage: validateQuery.perPage,
                total: count,
                data: users,
                totalPages: Math.ceil(count / validateQuery.perPage),
            })

            res.json({
                currentPage: validateQuery.currentPage,
                perPage: validateQuery.perPage,
                total: count,
                data: users,
                totalPages: Math.ceil(count / validateQuery.perPage),
            })
        } catch (error) {
            next(error)
            return
        }
    }

    async getOne(req: Request, res: Response, next: NextFunction) {
        const id = req.params

        if (isNaN(Number(id))) {
            const error = createHttpError(400, "Invalid url param.")
            next(error)
            return
        }

        try {
            const user = await this.userService.findById(Number(id))

            if (!user) {
                next(createHttpError(400, "User does not exist."))
                return
            }

            this.logger.info("User has been fetched successfully", {
                id,
            })
            res.json({ id })
        } catch (error) {
            next(error)
            return
        }
    }

    async update(req: UpdateUserRequest, res: Response, next: NextFunction) {
        // In our project: We are not allowing user to change the email id since it is used as username
        // In our project: We are not allowing admin user to change others password

        // Validation
        const result = validationResult(req)
        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() })
        }

        const { firstName, lastName, role, email, tenantId } = req.body
        const id = req.params

        if (isNaN(Number(id))) {
            const error = createHttpError(400, "Invalid url param.")
            next(error)
            return
        }

        try {
            await this.userService.update(Number(id), {
                firstName,
                lastName,
                role,
                email,
                tenantId,
            })

            this.logger.info("User has been updated successfully", {
                id,
            })
            res.json({ id })
        } catch (error) {
            next(error)
            return
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        const id = req.params

        if (isNaN(Number(id))) {
            const error = createHttpError(400, "Invalid url param.")
            next(error)
            return
        }

        try {
            await this.userService.delete(Number(id))

            this.logger.info("User has been deleted", {
                id,
            })
            res.json({ id })
        } catch (error) {
            next(error)
            return
        }
    }
}

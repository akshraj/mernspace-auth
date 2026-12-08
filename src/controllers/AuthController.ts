import { Response } from "express"
import { RegisterRequest } from "../types"
import { UserService } from "../services/userService"

export class AuthController {
    constructor(private userService: UserService) {
        this.userService = userService
    }
    async register(req: RegisterRequest, res: Response) {
        const { firstName, lastName, email, password } = req.body

        await this.userService.create({ firstName, lastName, email, password })

        res.status(201).json({ message: "User created successfully" })
    }
}

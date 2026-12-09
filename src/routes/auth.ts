import { NextFunction, Request, Response, Router } from "express"
import { AuthController } from "../controllers/AuthController"
import { UserService } from "../services/userService"
import { AppDataSource } from "../config/data-source"
import { User } from "../entities/User"
import logger from "../config/logger"

const router = Router()
const userRepository = AppDataSource.getRepository(User)
const userService = new UserService(userRepository)
const authController = new AuthController(userService, logger) // this is called dependency injection, we are injecting the userService into the authController

router.post("/register", (req: Request, res: Response, next: NextFunction) => {
    void authController.register(req, res, next)
})

export default router

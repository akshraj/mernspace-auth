import { NextFunction, Request, Response, Router } from "express"
import { AuthController } from "../controllers/AuthController"
import { UserService } from "../services/UserService"
import { AppDataSource } from "../config/data-source"
import { User } from "../entities/User"
import logger from "../config/logger"
import { HashService } from "../services/HashService"
import registerValidator from "../validators/register-validator"

const router = Router()
const userRepository = AppDataSource.getRepository(User)
const hashService = new HashService()
const userService = new UserService(userRepository, hashService)
const authController = new AuthController(userService, logger) // this is called dependency injection, we are injecting the userService into the authController

router.post(
    "/register",
    registerValidator,
    (req: Request, res: Response, next: NextFunction) => {
        void authController.register(req, res, next)
    },
)

export default router

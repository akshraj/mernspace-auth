import { NextFunction, Request, Response, Router } from "express"
import { AuthController } from "../controllers/AuthController"
import { UserService } from "../services/UserService"
import { AppDataSource } from "../config/data-source"
import { User } from "../entities/User"
import logger from "../config/logger"
import { HashService } from "../services/HashService"
import registerValidator from "../validators/register-validator"
import { RefreshToken } from "../entities/RefreshToken"
import { TokenService } from "../services/TokenService"
import loginValidator from "../validators/login-validator"

const router = Router()
const userRepository = AppDataSource.getRepository(User)
const refreshTokenRepository = AppDataSource.getRepository(RefreshToken)
const hashService = new HashService()
const userService = new UserService(userRepository, hashService)
const tokenService = new TokenService(refreshTokenRepository)
const authController = new AuthController(
    userService,
    tokenService,
    logger,
    hashService,
) // this is called dependency injection, we are injecting the userService into the authController

router.post(
    "/register",
    registerValidator,
    (req: Request, res: Response, next: NextFunction) => {
        void authController.register(req, res, next)
    },
)
router.post(
    "/login",
    loginValidator,
    (req: Request, res: Response, next: NextFunction) => {
        void authController.login(req, res, next)
    },
)

export default router

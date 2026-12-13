import { NextFunction, Request, Response, Router } from "express"
import { UserController } from "../controllers/UserController"
import { UserService } from "../services/UserService"
import logger from "../config/logger"
import { AppDataSource } from "../config/data-source"
import { User } from "../entities/User"
import { HashService } from "../services/HashService"
import authenticate from "../middlewares/authenticate"
import { canAccess } from "../middlewares/canAccess"
import { Roles } from "../constants"
import createUserValidator from "../validators/create-user-validator"
import listUserValidator from "../validators/list-user-validator"
import updateUserValidator from "../validators/update-user-validator"

const router = Router()

const userRepository = AppDataSource.getRepository(User)
const hashService = new HashService()
const userService = new UserService(userRepository, hashService)
const userController = new UserController(userService, logger)

router.post(
    "/",
    authenticate,
    canAccess([Roles.ADMIN]),
    createUserValidator,
    async (req: Request, res: Response, next: NextFunction) =>
        await userController.create(req, res, next),
)

router.get(
    "/",
    authenticate,
    canAccess([Roles.ADMIN]),
    listUserValidator,
    async (req: Request, res: Response, next: NextFunction) =>
        await userController.getAll(req, res, next),
)

router.get(
    "/:id",
    authenticate,
    async (req: Request, res: Response, next: NextFunction) =>
        await userController.getOne(req, res, next),
)

router.patch(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    updateUserValidator,
    async (req: Request, res: Response, next: NextFunction) =>
        await userController.update(req, res, next),
)

router.delete(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    async (req: Request, res: Response, next: NextFunction) =>
        await userController.delete(req, res, next),
)

export default router

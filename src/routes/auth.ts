import { Request, Response, Router } from "express"
import { AuthController } from "../controllers/AuthController"
import { UserService } from "../services/userService"
import { AppDataSource } from "../config/data-source"
import { User } from "../entities/User"

const router = Router()
const userRepository = AppDataSource.getRepository(User)
const userService = new UserService(userRepository)
const authController = new AuthController(userService) // this is called dependency injection, we are injecting the userService into the authController

router.post("/register", (req: Request, res: Response) => {
    void authController.register(req, res)
})

export default router

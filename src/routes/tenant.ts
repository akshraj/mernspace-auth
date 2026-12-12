import { Router, Request, Response, NextFunction } from "express"
import authenticate from "../middlewares/authenticate"
import TenantController from "../controllers/TenantController"

const router = Router()

const tenantController = new TenantController()

router.post("/", (req: Request, res: Response) => {
    void tenantController.create(req, res)
})

export default router

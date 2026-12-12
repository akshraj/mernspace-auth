import { Router, Request, Response, NextFunction } from "express"
import authenticate from "../middlewares/authenticate"
import TenantController from "../controllers/TenantController"
import { Tenant } from "../entities/Tenant"
import TenantService from "../services/TenantService"
import { AppDataSource } from "../config/data-source"
import logger from "../config/logger"

const router = Router()

const tenantRepository = AppDataSource.getRepository(Tenant)
const tenantService = new TenantService(tenantRepository)
const tenantController = new TenantController(tenantService, logger)

router.post(
    "/",
    authenticate,
    (req: Request, res: Response, next: NextFunction) => {
        void tenantController.create(req, res, next)
    },
)

export default router

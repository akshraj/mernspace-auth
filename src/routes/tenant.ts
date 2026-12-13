import { Router, Request, Response, NextFunction } from "express"
import authenticate from "../middlewares/authenticate"
import TenantController from "../controllers/TenantController"
import { Tenant } from "../entities/Tenant"
import TenantService from "../services/TenantService"
import { AppDataSource } from "../config/data-source"
import logger from "../config/logger"
import { canAccess } from "../middlewares/canAccess"
import { Roles } from "../constants"
import tenantValidator from "../validators/tenant-validator"
import listTenantValidator from "../validators/list-tenant-validator"

const router = Router()

const tenantRepository = AppDataSource.getRepository(Tenant)
const tenantService = new TenantService(tenantRepository)
const tenantController = new TenantController(tenantService, logger)

router.post(
    "/",
    authenticate,
    canAccess([Roles.ADMIN]),
    tenantValidator,
    (req: Request, res: Response, next: NextFunction) => {
        void tenantController.create(req, res, next)
    },
)

router.get(
    "/",
    authenticate,
    listTenantValidator,
    (req: Request, res: Response, next: NextFunction) => {
        void tenantController.getAll(req, res, next)
    },
)

router.get(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) => {
        void tenantController.getById(req, res, next)
    },
)

router.patch(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    tenantValidator,
    (req: Request, res: Response, next: NextFunction) => {
        void tenantController.delete(req, res, next)
    },
)
router.delete(
    "/:id",
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) => {
        void tenantController.delete(req, res, next)
    },
)

export default router

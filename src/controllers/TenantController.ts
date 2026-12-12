import { NextFunction, Response } from "express"
import TenantService from "../services/TenantService"
import { TenantRequest } from "../types"
import { Logger } from "winston"

export default class TenantController {
    constructor(
        private tenantService: TenantService,
        private logger: Logger,
    ) {}

    async create(req: TenantRequest, res: Response, next: NextFunction) {
        const { name, address } = req.body
        try {
            const tenant = await this.tenantService.create(name, address)
            this.logger.info("Tenant has been create", {
                id: tenant.id,
            })
            return res.status(201).json({
                id: tenant.id,
            })
        } catch (error) {
            next(error)
            return
        }
    }
}

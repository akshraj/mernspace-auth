import { NextFunction, Response, Request } from "express"
import TenantService from "../services/TenantService"
import { TenantQueryParams, TenantRequest } from "../types"
import { Logger } from "winston"
import createHttpError from "http-errors"
import { matchedData, validationResult } from "express-validator"

export default class TenantController {
    constructor(
        private tenantService: TenantService,
        private logger: Logger,
    ) {}

    async create(req: TenantRequest, res: Response, next: NextFunction) {
        // Validation
        const result = validationResult(req)
        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() })
        }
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

    async getAll(req: Request, res: Response, next: NextFunction) {
        const validateQuery = matchedData<TenantQueryParams>(req, {
            onlyValidData: true,
            locations: ["query"],
        })

        try {
            const [tenants, count] =
                await this.tenantService.getAll(validateQuery)

            this.logger.info("All tenant have been fetched", {
                currentPage: validateQuery.currentPage,
                perPage: validateQuery.perPage,
                total: count,
                totalPage: Math.ceil(count / validateQuery.perPage),
                data: tenants,
            })

            res.json({
                currentPage: validateQuery.currentPage,
                perPage: validateQuery.perPage,
                total: count,
                totalPage: Math.ceil(count / validateQuery.perPage),
                data: tenants,
            })
        } catch (error) {
            next(error)
            return
        }
    }

    async getById(req: Request, res: Response, next: NextFunction) {
        const id = req.params
        if (isNaN(Number(id))) {
            next(createHttpError(400, "Invalid url param."))
            return
        }
        try {
            const tenant = await this.tenantService.getById(Number(id))
            if (!tenant) {
                next(createHttpError(400, "Tenant does not exist."))
                return
            }
            this.logger.info("Tenant has been fetched")
            res.json(tenant)
        } catch (error) {
            next(error)
            throw error
        }
    }

    async update(req: TenantRequest, res: Response, next: NextFunction) {
        // Validation
        const result = validationResult(req)
        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() })
        }

        const { address, name } = req.body
        const id = req.params

        if (isNaN(Number(id))) {
            next(createHttpError(400, "Invalid url param."))
            return
        }

        try {
            await this.tenantService.update(Number(id), { name, address })
            this.logger.info("Tenant has been updated", { id })
            res.json({
                id,
            })
        } catch (error) {
            next(error)
            throw error
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        const id = req.params

        if (isNaN(Number(id))) {
            next(createHttpError(400, "Invalid url param."))
            return
        }
        try {
            const tenant = await this.tenantService.delete(Number(id))
            this.logger.info("Tenant has been deleted", {
                id: Number(id),
            })
            res.json({
                id,
            })
        } catch (error) {
            next(error)
            throw error
        }
    }
}

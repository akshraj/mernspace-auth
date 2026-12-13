import { Repository } from "typeorm"
import createHttpError from "http-errors"
import { Tenant } from "../entities/Tenant"
import { ITenant, TenantQueryParams } from "../types"

export default class TenantService {
    constructor(private tenantRepository: Repository<Tenant>) {}

    async create(name: string, address: string) {
        try {
            return await this.tenantRepository.save({
                address,
                name,
            })
        } catch (err) {
            const error = createHttpError(
                500,
                "failed to store data in database",
            )
            throw error
        }
    }

    async getAll(validateQuery: TenantQueryParams) {
        const queryBuilder = this.tenantRepository.createQueryBuilder("tenant")
        const { currentPage, perPage, q } = validateQuery
        if (q) {
            const searchTerm = `%${q}%`
            queryBuilder.where(
                "CONCAT(tenant.name,' ',tenant.address) ILike :q",
                { q: searchTerm },
            )
        }

        return await queryBuilder
            .skip((currentPage - 1) * perPage)
            .take(perPage)
            .orderBy("tenant.id", "DESC")
            .getManyAndCount()
    }

    async getById(id: number) {
        try {
            return await this.tenantRepository.findOne({
                where: {
                    id,
                },
            })
        } catch (error) {
            const err = createHttpError(500, "Unable to find tenant by id")
            throw err
        }
    }

    async update(id: number, tenantData: ITenant) {
        try {
            return await this.tenantRepository.update(id, tenantData)
        } catch (error) {
            const err = createHttpError(500, "Unable to delete the tenant")
            throw err
        }
    }
    async delete(id: number) {
        try {
            return await this.tenantRepository.delete(id)
        } catch (error) {
            const err = createHttpError(500, "Unable to delete the tenant")
            throw err
        }
    }
}

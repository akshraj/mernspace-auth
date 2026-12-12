import { Repository } from "typeorm"
import createHttpError from "http-errors"
import { Tenant } from "../entities/Tenant"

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
}

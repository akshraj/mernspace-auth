import { Repository } from "typeorm"
import { Tenant } from "./entities/Tenant"

export const calculateDiscount = (
    price: number,
    discountPercentage: number,
): number => {
    return price * (discountPercentage / 100)
}

export const isJwt = (token: string | null): boolean => {
    if (!token) {
        return false
    }
    const parts = token.split(".")
    if (parts.length !== 3) {
        return false
    }

    try {
        parts.forEach((part) => {
            Buffer.from(part, "base64").toString("utf-8")
        })
        return true
    } catch (error) {
        return false
    }
}

export const createTenant = async (repository: Repository<Tenant>) => {
    const tenant = await repository.save({
        name: "Test tenant",
        address: "Tenant address",
    })

    return tenant
}

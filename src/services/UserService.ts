import createHttpError from "http-errors"
import { Brackets, Repository } from "typeorm"
import { LimitedUserData, UserData, UserQueryParams } from "../types"
import { User } from "../entities/User"
import { HashService } from "./HashService"

export class UserService {
    constructor(
        private userRepository: Repository<User>,
        private hashService: HashService,
    ) {}
    async create({
        firstName,
        lastName,
        email,
        password,
        role,
        tenantId,
    }: UserData) {
        const user = await this.userRepository.findOne({
            where: { email },
        })

        if (user) {
            const err = createHttpError(400, "Email already exists")
            throw err
        }
        // Hash the password
        const hashedPassword = await this.hashService.hashPassword(password)
        try {
            const user = await this.userRepository.save({
                firstName,
                lastName,
                email,
                password: hashedPassword,
                role,
                tenant: tenantId ? { id: Number(tenantId) } : null,
            })
            return user
        } catch (err) {
            const error = createHttpError(
                500,
                "failed to store data in database",
            )
            throw error
        }
    }

    async findByEmail(email: string) {
        return await this.userRepository.findOne({
            where: { email },
        })
    }

    async findByEmailWithPassword(email: string) {
        return await this.userRepository.findOne({
            where: { email },
            select: {
                email: true,
                firstName: true,
                lastName: true,
                password: true,
                role: true,
                id: true,
            },
        })
    }

    async findById(id: number) {
        return await this.userRepository.findOne({
            where: { id },
        })
    }

    async getAll(validateQuery: UserQueryParams) {
        const queryBuilder = this.userRepository.createQueryBuilder("user")
        const { q, role, currentPage, perPage } = validateQuery

        if (q) {
            const searchTerm = `%${q}%`
            queryBuilder.where(
                new Brackets((qb) => {
                    qb.where(
                        "CONCAT(user.firstName,' ',user.lastName) ILike :q",
                        { q: searchTerm },
                    ).orWhere("user.email ILike :q", { q: searchTerm })
                }),
            )
        }

        if (role) {
            queryBuilder.andWhere("user.role = :role", {
                role,
            })
        }

        return await queryBuilder
            .leftJoinAndSelect("user.tenant", "tenant")
            .skip((currentPage - 1) * perPage)
            .take(perPage)
            .orderBy("user.id", "DESC")
            .getManyAndCount()
    }

    async update(
        id: number,
        { firstName, lastName, role, email, tenantId }: LimitedUserData,
    ) {
        try {
            await this.userRepository.update(id, {
                firstName,
                lastName,
                role,
                email,
                tenant: tenantId ? { id: tenantId } : null,
            })
        } catch (error) {
            const err = createHttpError(
                500,
                "Failed to update the user in the database",
            )
            throw err
        }
    }

    async delete(id: number) {
        return await this.userRepository.delete(id)
    }
}

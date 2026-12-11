import { Repository } from "typeorm"
import { UserData } from "../types"
import { User } from "../entities/User"
import createHttpError from "http-errors"
import { Roles } from "../constants"
import { HashService } from "./HashService"

export class UserService {
    constructor(
        private userRepository: Repository<User>,
        private hashService: HashService,
    ) {}
    async create({ firstName, lastName, email, password }: UserData) {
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
                role: Roles.CUSTOMER,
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

    async findById(id: number) {
        return await this.userRepository.findOne({
            where: { id },
        })
    }
}

import { Repository } from "typeorm"
import { UserData } from "../types"
import { User } from "../entities/User"
import createHttpError from "http-errors"

export class UserService {
    constructor(private userRepository: Repository<User>) {}
    async create({ firstName, lastName, email, password }: UserData) {
        try {
            const user = await this.userRepository.save({
                firstName,
                lastName,
                email,
                password,
            })
            return user
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (err) {
            const error = createHttpError(
                500,
                "failed to store data in database",
            )
            throw error
        }
    }
}

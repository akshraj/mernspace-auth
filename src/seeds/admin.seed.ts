import { AppDataSource } from "../config/data-source"
import { Config } from "../config"
import logger from "../config/logger"
import { Roles } from "../constants"
import { User } from "../entities/User"
import { HashService } from "../services/HashService"

export const seedAdminUser = async (): Promise<void> => {
    const userRepository = AppDataSource.getRepository(User)

    const existingAdmin = await userRepository.findOne({
        where: {
            role: Roles.ADMIN,
        },
    })

    if (existingAdmin) {
        logger.info("Admin user already exists. Skipping seed.")
        return
    }

    if (!Config.ADMIN_EMAIL || !Config.ADMIN_PASSWORD) {
        throw new Error("Admin credentials are not configured")
    }

    const hashService = new HashService()

    const hashedPassword = await hashService.hashPassword(Config.ADMIN_PASSWORD)

    const user = await userRepository.save({
        firstName: Config.ADMIN_FIRST_NAME,
        lastName: Config.ADMIN_LAST_NAME,
        email: Config.ADMIN_EMAIL,
        password: hashedPassword,
        role: Roles.ADMIN,
    })

    logger.info("Admin user created successfully", {
        id: user.id,
    })
}

import app from "./app"
import { Config } from "./config"
import { AppDataSource } from "./config/data-source"
import logger from "./config/logger"
import { Roles } from "./constants"
import { User } from "./entities/User"
import { HashService } from "./services/HashService"

const startServer = async () => {
    const PORT = Config.PORT
    try {
        await AppDataSource.initialize()
        logger.info("Database connected successfully")
        app.listen(PORT, () => {
            logger.info(`Server is running on port ${PORT}`)
        })
        await creatAdminUser()
    } catch (error) {
        console.error(
            `Error occurred: ${error instanceof Error ? error.message : String(error)}`,
        )
        setTimeout(() => {
            process.exit(1)
        }, 1000)
    }
}

const creatAdminUser = async () => {
    try {
        const userRepository = AppDataSource.getRepository(User)

        const isAdminUserAlreadyExists = await userRepository.findOne({
            where: {
                role: Roles.ADMIN,
            },
        })

        if (isAdminUserAlreadyExists) {
            return
        }

        const userData = {
            firstName: "Akshay",
            lastName: "Raj",
            email: "admin@mail.com",
            password: "Secret123",
            role: Roles.ADMIN,
        }

        const hashService = new HashService()

        const hashedPassword = await hashService.hashPassword(userData.password)

        const user = await userRepository.save({
            ...userData,
            password: hashedPassword,
        })

        logger.info("Admin user created successfully", {
            id: user.id,
        })
    } catch (error) {
        console.log("error", error)
    }
}

void startServer()

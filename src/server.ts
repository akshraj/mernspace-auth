import app from "./app"
import { Config } from "./config"
import { AppDataSource } from "./config/data-source"
import logger from "./config/logger"
import { runSeeds } from "./seeds"

const startServer = async () => {
    const PORT = Config.PORT
    try {
        await AppDataSource.initialize()
        logger.info("Database connected successfully")
        app.listen(PORT, () => {
            logger.info(`Server is running on port ${PORT}`)
        })

        await runSeeds()
    } catch (error) {
        console.error(
            `Error occurred: ${error instanceof Error ? error.message : String(error)}`,
        )
        setTimeout(() => {
            process.exit(1)
        }, 1000)
    }
}

void startServer()

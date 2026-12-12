import "reflect-metadata"
import { DataSource } from "typeorm"
import { User } from "../entities/User"
import { Config } from "."
import { RefreshToken } from "../entities/RefreshToken"
import { Tenant } from "../entities/Tenant"

export const AppDataSource = new DataSource({
    type: "postgres",
    host: Config.DB_HOST!,
    port: Number(Config.DB_PORT!),
    username: Config.DB_USERNAME!,
    password: Config.DB_PASSWORD!,
    database: Config.DB_NAME!,
    //synchronize: Config.NODE_ENV === "test" || Config.NODE_ENV === "dev", // do not use in production - otherwise you can lose production data
    synchronize: false,
    logging: false,
    entities: [__dirname + "/../entities/*{.js,.ts}"],
    migrations: [__dirname + "/../migrations/*{.js,.ts}"],

    // optional
    migrationsRun: false,
    migrationsTableName: "migrations",
    migrationsTransactionMode: "all",
    subscribers: [],
})

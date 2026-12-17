import { DataSource } from "typeorm"
import { AppDataSource } from "../../src/config/data-source"
import { User } from "../../src/entities/User"
import { Roles } from "../../src/constants"
import { runSeeds } from "../../src/seeds"

describe("create admin user", () => {
    let connection: DataSource
    beforeAll(async () => {
        connection = await AppDataSource.initialize()
    })

    beforeEach(async () => {
        await connection.dropDatabase()
        await connection.synchronize()
    })

    afterAll(async () => {
        await connection.destroy()
    })

    it("should create admin user", async () => {
        await runSeeds()

        const userRepository = connection.getRepository(User)
        const users = await userRepository.find({
            where: {
                role: Roles.ADMIN,
            },
        })

        expect(users).toHaveLength(1)
    })
    it("should not create admin user if already created", async () => {
        await runSeeds()

        const userRepository = connection.getRepository(User)

        const existingUser = await userRepository.findOne({
            where: {
                role: Roles.ADMIN,
            },
        })

        await runSeeds()

        const users = await userRepository.find({
            where: {
                role: Roles.ADMIN,
            },
        })

        expect(users).toHaveLength(1)
        expect(users[0].id).toBe(existingUser?.id)
    })
})

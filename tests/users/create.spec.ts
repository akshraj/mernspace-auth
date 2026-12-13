import { DataSource } from "typeorm"
import request from "supertest"
import bcrypt from "bcrypt"
import createJWKSMock, { JWKSMock } from "mock-jwks"
import { AppDataSource } from "../../src/config/data-source"
import app from "../../src/app"
import { User } from "../../src/entities/User"
import { Roles } from "../../src/constants"
import { Tenant } from "../../src/entities/Tenant"
import { createTenant } from "../../src/utils"

describe("POST /users", () => {
    let connection: DataSource
    let jwksMock: JWKSMock
    beforeAll(async () => {
        jwksMock = createJWKSMock("http://localhost:5501")
        connection = await AppDataSource.initialize()
    })

    beforeEach(async () => {
        jwksMock.start()
        await connection.dropDatabase()
        await connection.synchronize()
    })

    afterEach(() => {
        jwksMock.stop()
    })

    afterAll(async () => {
        await connection.destroy()
    })

    describe("given all fields", () => {
        it("should persist the user in the database", async () => {
            // Assert
            // create tenant first
            const tenant = await createTenant(connection.getRepository(Tenant))

            // Register user
            const userData = {
                firstName: "Rakesh",
                lastName: "K",
                email: "rakesh@mern.space",
                password: "password",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            }

            const adminToken = jwksMock.token({
                sub: "1",
                role: Roles.ADMIN,
            })

            await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${adminToken}`])
                .send(userData)

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find()

            expect(users).toHaveLength(1)
            expect(users[0]?.email).toBe(userData.email)
        })

        it("should created user be manager", async () => {
            // Assert
            const tenant = await createTenant(connection.getRepository(Tenant))

            // Register user
            const userData = {
                firstName: "Rakesh",
                lastName: "K",
                email: "rakesh@mern.space",
                password: "password",
                role: Roles.MANAGER,
                tenantId: tenant.id,
            }

            const adminToken = jwksMock.token({
                sub: "1",
                role: Roles.ADMIN,
            })

            await request(app)
                .post("/users")
                .set("Cookie", [`accessToken=${adminToken}`])
                .send(userData)

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find()

            expect(users).toHaveLength(1)
            expect(users[0]?.role).toBe(Roles.MANAGER)
            expect(users[0]?.email).toBe(userData.email)
        })

        it.todo("should return 403 if non admin user tries to create a user")
    })
})

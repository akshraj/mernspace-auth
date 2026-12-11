import { DataSource } from "typeorm"
import request from "supertest"
import bcrypt from "bcrypt"
import createJWKSMock, { JWKSMock } from "mock-jwks"
import { AppDataSource } from "../../src/config/data-source"
import app from "../../src/app"
import { User } from "../../src/entities/User"
import { Roles } from "../../src/constants"

describe("GET /auth/self", () => {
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
        it("should return the 200 status code", async () => {
            // Generate token
            const accessToken = jwksMock.token({
                sub: "1",
                role: Roles.CUSTOMER,
            })
            const response = await request(app)
                .get("/auth/self")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send()

            expect(response.statusCode).toBe(200)
        })
        it("should return the user data", async () => {
            // Register user
            const userData = {
                firstName: "Rakesh",
                lastName: "K",
                email: "rakesh@mern.space",
                password: "password",
            }
            const hashedPassword = await bcrypt.hash(userData.password, 10)

            const userRepository = connection.getRepository(User)
            const user = await userRepository.save({
                ...userData,
                password: hashedPassword,
                role: Roles.CUSTOMER,
            })

            // Generate token
            const accessToken = jwksMock.token({
                sub: String(user.id),
                role: user.role,
            })
            // Add token to cookie

            const response = await request(app)
                .get("/auth/self")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send()

            // Assert

            // check if user id matches with registered user
            expect((response.body as Record<string, string>).id).toBe(user.id)
        })

        it("should not return the password in response", async () => {
            const userData = {
                firstName: "Rakesh",
                lastName: "K",
                email: "rakesh@mern.space",
                password: "password",
            }
            const hashedPassword = await bcrypt.hash(userData.password, 10)

            const userRepository = connection.getRepository(User)
            const user = await userRepository.save({
                ...userData,
                password: hashedPassword,
                role: Roles.CUSTOMER,
            })

            // Generate token
            const accessToken = jwksMock.token({
                sub: String(user.id),
                role: user.role,
            })
            // Add token to cookie

            const response = await request(app)
                .get("/auth/self")
                .set("Cookie", [`accessToken=${accessToken}`])
                .send()

            // Assert

            // check if response has password field
            expect(response.body).not.toHaveProperty("password")
        })

        it("should return 401 if no access token is found", async () => {
            const response = await request(app).get("/auth/self").send()

            // Assert

            // check if user id matches with registered user
            expect(response.statusCode).toBe(401)
        })
    })
})

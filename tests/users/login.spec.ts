import request from "supertest"
import bcrypt from "bcrypt"
import { DataSource } from "typeorm"
import { AppDataSource } from "../../src/config/data-source"
import app from "../../src/app"
import { User } from "../../src/entities/User"
import { Roles } from "../../src/constants"
import { isJwt } from "../../src/utils"

describe("POST /auth/login", () => {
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

    describe("given all fields", () => {
        it("should return 200 if login successful", async () => {
            // Arrange
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }

            const hashedPassword = await bcrypt.hash(userData.password, 10)

            const userRepository = connection.getRepository(User)
            await userRepository.save({
                ...userData,
                password: hashedPassword,
                role: Roles.CUSTOMER,
            })

            // Act
            const response = await request(app)
                .post("/auth/login")
                .send(userData)

            // Assert
            expect(response.status).toBe(200)
        })

        it("should return accessToken and refreshToken in cookie after login", async () => {
            // Arrange
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }

            const hashedPassword = await bcrypt.hash(userData.password, 10)

            const userRepository = connection.getRepository(User)
            await userRepository.save({
                ...userData,
                password: hashedPassword,
                role: Roles.CUSTOMER,
            })

            // Act
            const response = await request(app)
                .post("/auth/login")
                .send(userData)

            interface Headers {
                ["set-cookie"]: string[]
            }
            let accessToken = null
            let refreshToken = null

            const cookies =
                (response.headers as unknown as Headers)["set-cookie"] || []

            cookies.forEach((cookie) => {
                if (cookie.startsWith("accessToken=")) {
                    accessToken = cookie.split(";")[0]?.split("=")[1]
                }
                if (cookie.startsWith("refreshToken=")) {
                    refreshToken = cookie.split(";")[0]?.split("=")[1]
                }
            })

            expect(accessToken).not.toBeNull()
            expect(refreshToken).not.toBeNull()

            expect(isJwt(accessToken)).toBeTruthy()
            expect(isJwt(refreshToken)).toBeTruthy()
        })
    })

    describe("fields are missing", () => {
        it("should return the 400 if email or password is wrong", async () => {
            const userData = {
                firstName: "Rakesh",
                lastName: "K",
                email: "rakesh@mern.space",
                password: "password",
            }

            const hashedPassword = await bcrypt.hash(userData.password, 10)

            const userRepository = connection.getRepository(User)
            await userRepository.save({
                ...userData,
                password: hashedPassword,
                role: Roles.CUSTOMER,
            })

            // Act
            const response = await request(app)
                .post("/auth/login")
                .send({ email: userData.email, password: "wrongPassword" })

            // Assert

            expect(response.statusCode).toBe(400)
        })
    })
})

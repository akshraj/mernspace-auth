import request from "supertest"
import app from "../../src/app"
import { User } from "../../src/entities/User"
import { DataSource } from "typeorm"
import { AppDataSource } from "../../src/config/data-source"
import { Roles } from "../../src/constants"
import { isJwt } from "../../src/utils"
import { RefreshToken } from "../../src/entities/RefreshToken"

describe("POST /auth/register", () => {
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

    describe("Given all fields", () => {
        it("should return 201 status code", async () => {
            // AAA
            // Arrange
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)
            // Assert
            expect(response.status).toBe(201)
        })

        it("should return valid json response", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            // Assert
            expect(response.headers["content-type"]).toEqual(
                expect.stringContaining("json"),
            )
        })

        it("should persist the user in the database", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            await request(app).post("/auth/register").send(userData)
            // Assert

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find()
            expect(users).toHaveLength(1)
            expect(users[0]?.firstName).toBe(userData.firstName)
            expect(users[0]?.lastName).toBe(userData.lastName)
            expect(users[0]?.email).toBe(userData.email)
        })
        it("should return an id of the created user", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)
            // Assert
            expect(response.body).toHaveProperty("id")

            const userRepository = connection.getRepository(User)
            const user = await userRepository.find()

            expect((response.body as Record<string, unknown>).id).toBe(
                user[0]?.id,
            )
        })

        it("should assign a customer role", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            await request(app).post("/auth/register").send(userData)

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find()
            expect(users[0]).toHaveProperty("role")
            expect(users[0]?.role).toBe(Roles.CUSTOMER)
        })

        it("should store the hashed password in the database", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            await request(app).post("/auth/register").send(userData)

            //Assert

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find({
                select: {
                    password: true,
                },
            })
            expect(users[0]?.password).not.toBe(userData.password)
            expect(users[0]?.password).toHaveLength(60)
            expect(users[0]?.password).toMatch(/^\$2b\$\d+\$/)
        })

        it("should check if the email is unique", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act
            const userRepository = connection.getRepository(User)
            await userRepository.save({ ...userData, role: Roles.CUSTOMER })

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            const users = await userRepository.find()

            // Assert

            expect(response.statusCode).toBe(400)
            expect(users).toHaveLength(1)
        })

        it("should store refresh token in database", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act
            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            //Assert
            const refreshTokenRepo = connection.getRepository(RefreshToken)

            // const refreshTokens = await refreshTokenRepo.find()
            // expect(refreshTokens).toHaveLength(1)

            const tokens = await refreshTokenRepo
                .createQueryBuilder("refreshToken")
                .where("refreshToken.userId = :userId", {
                    userId: (response.body as Record<string, string>).id,
                })
                .getMany()

            expect(tokens).toHaveLength(1)
        })
    })

    describe("fields are missing", () => {
        it("should return 400 status code if email field is missing", async () => {
            const userData = {
                firstName: "John",
                lastName: "Doe",
                email: "",
                password: "secret123",
            }
            // Act
            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find()

            expect(response.statusCode).toBe(400)
            expect(users).toHaveLength(0)
            expect(
                (response.body as Record<string, unknown>)?.errors,
            ).toHaveLength(1)
            expect(
                (
                    (response.body as Record<string, unknown>).errors as Array<
                        Record<string, string>
                    >
                )?.[0],
            ).toMatchObject({
                path: "email",
                msg: "Email is required",
            })
        })
        it("should return 400 if firstName field is missing", async () => {
            const userData = {
                firstName: "",
                lastName: "Doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            expect(response.statusCode).toBe(400)
        })

        it("should return 400 if lastName field is missing", async () => {
            const userData = {
                firstName: "john",
                lastName: "",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            expect(response.statusCode).toBe(400)
        })

        it("should return 400 if password field is missing", async () => {
            const userData = {
                firstName: "john",
                lastName: "doe",
                email: "john.doe@example.com",
                password: "",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            expect(response.statusCode).toBe(400)
        })

        it("should return the access token and refresh token inside a cookie", async () => {
            const userData = {
                firstName: "john",
                lastName: "doe",
                email: "john.doe@example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            interface Headers {
                ["set-cookie"]: string[]
            }

            // Assert
            let accessToken = null
            let refreshToken = null
            const cookies =
                (response.headers as unknown as Headers)["set-cookie"] || []

            cookies?.forEach((cookie) => {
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

    describe("fields are not in proper format", () => {
        it("should trim the email field", async () => {
            const userData = {
                firstName: "john",
                lastName: "doe",
                email: "  john.doe@example.com  ",
                password: "secret@123",
            }
            // Act

            await request(app).post("/auth/register").send(userData)

            // Assert

            const userRepository = connection.getRepository(User)
            const users = await userRepository.find()

            expect(users[0]?.email).toBe("john.doe@example.com")
        })

        it("should return 400 if email is not a valid email", async () => {
            const userData = {
                firstName: "john",
                lastName: "doe",
                email: "john.doe2example.com",
                password: "secret123",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            expect(response.statusCode).toBe(400)
        })

        it("should return 400 if password length is less than 8", async () => {
            const userData = {
                firstName: "john",
                lastName: "doe",
                email: "john.doe@example.com",
                password: "secr",
            }
            // Act

            const response = await request(app)
                .post("/auth/register")
                .send(userData)

            expect(response.statusCode).toBe(400)
        })
    })
})

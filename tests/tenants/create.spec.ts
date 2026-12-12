import request from "supertest"
import bcrypt from "bcrypt"
import { DataSource } from "typeorm"
import { AppDataSource } from "../../src/config/data-source"
import app from "../../src/app"
import { Tenant } from "../../src/entities/Tenant"
import createJWKSMock, { JWKSMock } from "mock-jwks"
import { Roles } from "../../src/constants"

describe("POST /tenants", () => {
    let connection: DataSource
    let jwksMock: JWKSMock
    let adminToken: string
    beforeAll(async () => {
        jwksMock = createJWKSMock("http://localhost:5501")
        connection = await AppDataSource.initialize()
    })

    beforeEach(async () => {
        jwksMock.start()
        await connection.dropDatabase()
        await connection.synchronize()
        adminToken = jwksMock.token({
            sub: "1",
            role: Roles.ADMIN,
        })
    })

    afterEach(() => {
        jwksMock.stop()
    })

    afterAll(async () => {
        await connection.destroy()
    })

    describe("given all fields", () => {
        it("should return a 201 status code", async () => {
            // Arrange
            const tenantData = {
                name: "tenant name",
                address: "tenant address",
            }
            // Act
            const response = await request(app)
                .post("/tenants")
                .set("Cookie", [`accessToken=${adminToken}`])
                .send(tenantData)

            // Assert
            expect(response.status).toBe(201)
        })

        it("should create a tenant in database", async () => {
            // Arrange
            const tenantData = {
                name: "tenant name",
                address: "tenant address",
            }

            const tenantRepo = connection.getRepository(Tenant)

            // await tenantRepo.save(tenantData)

            // Act
            await request(app)
                .post("/tenants")
                .set("Cookie", [`accessToken=${adminToken}`])
                .send(tenantData)

            const tenants = await tenantRepo.find()

            // Assert
            expect(tenants).toHaveLength(1)
            expect(tenants[0]?.name).toBe(tenantData.name)
        })

        it("should return 401 if user is not authenticated", async () => {
            // Arrange
            const tenantData = {
                name: "tenant name",
                address: "tenant address",
            }

            const tenantRepo = connection.getRepository(Tenant)

            // await tenantRepo.save(tenantData)

            // Act
            const response = await request(app)
                .post("/tenants")
                .send(tenantData)

            expect(response.statusCode).toBe(401)

            const tenants = await tenantRepo.find()

            // Assert
            expect(tenants).toHaveLength(0)
        })

        it("should return 403 if user is not an admin", async () => {
            const managerToken = jwksMock.token({
                sub: "1",
                role: Roles.MANAGER,
            })
            // Arrange
            const tenantData = {
                name: "tenant name",
                address: "tenant address",
            }

            const tenantRepo = connection.getRepository(Tenant)

            // Act
            const response = await request(app)
                .post("/tenants")
                .set("Cookie", [`accessToken=${managerToken}`])
                .send(tenantData)

            expect(response.statusCode).toBe(403)

            const tenants = await tenantRepo.find()

            // Assert
            expect(tenants).toHaveLength(0)
        })
    })
})

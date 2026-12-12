import request from "supertest"
import bcrypt from "bcrypt"
import { DataSource } from "typeorm"
import { AppDataSource } from "../../src/config/data-source"
import app from "../../src/app"

describe("POST /tenants", () => {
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
        it("should return a 201 status code", async () => {
            // Arrange
            const tenantData = {
                name: "tenant name",
                address: "tenant address",
            }
            // Act
            const response = await request(app)
                .post("/tenants")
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
            // Act
            const response = await request(app)
                .post("/tenants")
                .send(tenantData)

            // Assert
            expect(response.status).toBe(201)
        })
    })

    describe("fields are missing", () => {})
})

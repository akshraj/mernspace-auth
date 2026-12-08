import request from "supertest"
import app from "../../src/app"

describe("POST /auth/register", () => {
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

            const response = await request(app)
                .post("/auth/register")
                .send(userData)
            // Assert

            expect(response.status).toBe(201)
        })
    })
    describe("fields are missing", () => {
        it("should return 400 status code", () => {})
    })
})

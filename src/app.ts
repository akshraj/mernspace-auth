import "reflect-metadata"
import express, { NextFunction, Request, Response } from "express"
import { HttpError } from "http-errors"
import cookieParser from "cookie-parser"
import cors from "cors"
import logger from "./config/logger"
import authRouter from "./routes/auth"
import tenantRouter from "./routes/tenant"
import userRouter from "./routes/user"
import { Config } from "./config"

const app = express()
app.use(
    cors({
        // todo: move to .env file
        origin: [Config.CORS_ALLOWED_ORIGINS!],
        credentials: true,
    }),
)
app.use("/.well-known", express.static("public/.well-known"))

app.use(express.static("public"))

app.use(cookieParser())

app.use(express.json())

app.get("/", (req: Request, res: Response) => {
    res.send("Hello, World!")
})

app.use("/auth", authRouter)
app.use("/tenants", tenantRouter)
app.use("/users", userRouter)

// global error handler
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
    logger.error(`Error occurred: ${err.message}`)
    const statusCode = err.statusCode || err.status || 500

    res.status(statusCode).json({
        errors: [
            {
                type: err.name,
                msg: err.message,
                path: "",
                location: "",
            },
        ],
    })
})

export default app

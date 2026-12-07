import express, { NextFunction, Request, Response } from "express"
import logger from "./config/logger"
import { HttpError } from "http-errors"

const app = express()

app.get("/", (req: Request, res: Response) => {
    res.send("Hello, World!")
})

// global error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
    logger.error(`Error occurred: ${err.message}`)
    const statusCode = err.statusCode || 500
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

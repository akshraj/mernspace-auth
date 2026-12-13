import { checkSchema } from "express-validator"

export default checkSchema(
    {
        q: {
            trim: true,
            customSanitizer: {
                options: (value: unknown) => {
                    return value ?? ""
                },
            },
        },
        role: {
            trim: true,
            customSanitizer: {
                options: (value: unknown) => {
                    return value ?? ""
                },
            },
        },
        currentPage: {
            customSanitizer: {
                options: (value: unknown) => {
                    const parsedValue = Number(value)
                    return isNaN(Number(parsedValue)) ? 1 : parsedValue
                },
            },
        },
        perPage: {
            customSanitizer: {
                options: (value: unknown) => {
                    const parsedValue = Number(value)
                    return isNaN(Number(parsedValue)) ? 6 : parsedValue
                },
            },
        },
    },
    ["query"],
)

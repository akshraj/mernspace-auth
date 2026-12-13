import { checkSchema } from "express-validator"

export default checkSchema(
    {
        q: {
            trim: true,
            escape: true,
            optional: true,
            customSanitizer: {
                options: (value: unknown) => {
                    return value ?? ""
                },
            },
        },
        currentPage: {
            trim: true,
            customSanitizer: {
                options: (value: unknown) => {
                    const parsedValue = Number(value)
                    return isNaN(Number(parsedValue)) ? 6 : parsedValue
                },
            },
        },
        perPage: {
            trim: true,
            customSanitizer: {
                options: (value: unknown) => {
                    const parsedValue = Number(value)
                    return isNaN(Number(parsedValue)) ? 1 : parsedValue
                },
            },
        },
    },
    ["query"],
)

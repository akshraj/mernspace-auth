import { checkSchema } from "express-validator"

export default checkSchema(
    {
        email: {
            trim: true,
            escape: true,
            notEmpty: {
                errorMessage: "Email is required",
                bail: true,
            },
            isEmail: {
                errorMessage: "Invalid email address",
            },
        },
        password: {
            notEmpty: {
                errorMessage: "Password is required",
            },
            trim: true,
        },
    },
    ["body"],
)

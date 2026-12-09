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
        firstName: {
            errorMessage: "firstName is required",
            notEmpty: true,
            escape: true,
            trim: true,
        },
        lastName: {
            errorMessage: "lastName is required",
            notEmpty: true,
            escape: true,
            trim: true,
        },
        password: {
            notEmpty: {
                errorMessage: "Password is required",
                bail: true,
            },
            isLength: {
                options: {
                    min: 8,
                    max: 16,
                },
                errorMessage: "password length cannot be less than 8",
            },
            trim: true,
        },
    },
    ["body"],
)

// export default [
//     body('email')
//     .notEmpty()
//     .withMessage("Email is required")
// ]

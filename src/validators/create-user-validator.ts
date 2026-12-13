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
                errorMessage: "Email should be a valid email",
            },
        },
        firstName: {
            trim: true,
            notEmpty: true,
            errorMessage: "firstName is required",
            escape: true,
        },
        lastName: {
            trim: true,
            notEmpty: true,
            errorMessage: "lastName is required",
            escape: true,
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
        role: {
            trim: true,
            errorMessage: "Role is required",
            notEmpty: true,
            escape: true,
        },
    },
    ["body"],
)

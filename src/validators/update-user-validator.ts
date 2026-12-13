import { checkSchema } from "express-validator"
import { UpdateUserRequest } from "../types"
import { Roles } from "../constants"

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
        role: {
            trim: true,
            notEmpty: {
                errorMessage: "Role is required!",
                bail: true,
            },
            isIn: {
                options: [Object.values(Roles)],
                errorMessage: "Invalid role",
            },
        },
        tenantId: {
            errorMessage: "Tenant id is required!",
            trim: true,
            custom: {
                options: (value: string, { req }) => {
                    const role = (req as UpdateUserRequest).body.role
                    if (role === "admin") {
                        return true
                    } else {
                        return !!value
                    }
                },
            },
        },
    },
    ["body"],
)

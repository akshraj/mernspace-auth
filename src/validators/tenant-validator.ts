import { checkSchema } from "express-validator"

export default checkSchema(
    {
        name: {
            trim: true,
            escape: true,
            notEmpty: {
                errorMessage: "Name is required",
                bail: true,
            },
            isLength: {
                options: {
                    max: 100,
                },
                errorMessage: "Name cannot be greater than 100 characters",
            },
        },
        address: {
            trim: true,
            escape: true,
            notEmpty: {
                errorMessage: "Address is required",
            },
            isLength: {
                options: {
                    max: 255,
                },
                errorMessage: "Name cannot be greater than 255 characters",
            },
        },
    },
    ["body"],
)

import { Request, Response } from "express"

export default class TenantController {
    // constructor(){

    // }

    async create(req: Request, res: Response) {
        return res.status(201).json({})
    }
}

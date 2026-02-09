import { Request, Response } from "express"
import { barService } from "../services/bar.service"

export const barController = {
    async getAll(req: Request, res: Response) {
        const bars = await barService.getAll()
        res.json(bars)
    },

    async getById(req: Request, res: Response) {
        const id = Number(req.params.id)
        const bar = await barService.getById(id)
        res.json(bar)
    },
}

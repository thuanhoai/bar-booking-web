import { Request, Response } from "express"
import { tableService } from "../services/table.service"

export const tableController = {
    async getByBar(req: Request, res: Response) {
        const barId = Number(req.params.barId)
        const tables = await tableService.getByBar(barId)
        res.json(tables)
    },

    async getById(req: Request, res: Response) {
        const table = await tableService.getById(Number(req.params.id))
        if (!table) return res.status(404).json({ message: "Not found" })
        res.json(table)
    },

    async create(req: Request, res: Response) {
        const result = await tableService.create(req.body)
        res.json(result)
    },

    async update(req: Request, res: Response) {
        await tableService.update(Number(req.params.id), req.body)
        res.json({ success: true })
    },

    async delete(req: Request, res: Response) {
        await tableService.delete(Number(req.params.id))
        res.json({ success: true })
    },
}

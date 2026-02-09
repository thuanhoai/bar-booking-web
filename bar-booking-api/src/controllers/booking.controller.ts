import { Request, Response } from "express"
import { bookingService } from "../services/booking.service"

export const bookingController = {
    /* ===== PUBLIC ===== */
    async create(req: Request, res: Response) {
        try {
            const booking = await bookingService.create(req.body)
            res.json(booking)
        } catch (e) {
            res.status(500).json({ message: "Create booking failed" })
        }
    },

    /* ===== ADMIN ===== */
    async getAll(req: Request, res: Response) {
        const bookings = await bookingService.getAll(req.query)
        res.json(bookings)
    },

    async getById(req: Request, res: Response) {
        const booking = await bookingService.getById(Number(req.params.id))
        if (!booking) {
            return res.status(404).json({ message: "Not found" })
        }
        res.json(booking)
    },

    async updateStatus(req: Request, res: Response) {
        await bookingService.updateStatus(
            Number(req.params.id),
            req.body.status
        )
        res.json({ success: true })
    },

    async delete(req: Request, res: Response) {
        await bookingService.delete(Number(req.params.id))
        res.json({ success: true })
    },
}

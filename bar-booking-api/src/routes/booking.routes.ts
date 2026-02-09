import express from "express"
import { bookingService } from "../services/booking.service"

const router = express.Router()

/* ================= CREATE (USER) ================= */
router.post("/", async (req, res) => {
    const booking = await bookingService.create(req.body)
    res.json(booking)
})

/* ================= GET ALL (ADMIN) ================= */
router.get("/", async (req, res) => {
    const bookings = await bookingService.getAll(req.query)
    res.json(bookings)
})

/* ================= GET BY ID ================= */
router.get("/:id", async (req, res) => {
    const booking = await bookingService.getById(Number(req.params.id))
    if (!booking) {
        return res.status(404).json({ message: "Not found" })
    }
    res.json(booking)
})

/* ================= UPDATE STATUS ================= */
router.put("/:id/status", async (req, res) => {
    const { status } = req.body
    await bookingService.updateStatus(Number(req.params.id), status)
    res.json({ success: true })
})

/* ================= DELETE ================= */
router.delete("/:id", async (req, res) => {
    await bookingService.delete(Number(req.params.id))
    res.json({ success: true })
})

export default router

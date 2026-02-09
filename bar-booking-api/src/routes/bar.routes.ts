import express from "express"
import { barService } from "../services/bar.service"

const router = express.Router()

router.get("/", async (_req, res) => {
    res.json(await barService.getAll())
})

router.get("/:id", async (req, res) => {
    const bar = await barService.getById(Number(req.params.id))
    if (!bar) return res.status(404).json({ message: "Not found" })
    res.json(bar)
})

router.post("/", async (req, res) => {
    const result = await barService.create(req.body)
    res.json(result)
})

router.put("/:id", async (req, res) => {
    await barService.update(Number(req.params.id), req.body)
    res.json({ success: true })
})

router.delete("/:id", async (req, res) => {
    await barService.delete(Number(req.params.id))
    res.json({ success: true })
})

export default router

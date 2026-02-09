import express from "express"
import { blogService } from "../services/blog.service"

const router = express.Router()

/* ================= ADMIN ================= */
router.get("/admin/all", async (_req, res) => {
    const result = await blogService.getAllAdmin()
    res.json(result)
})

/* ================= USER ================= */
router.get("/", async (_req, res) => {
    const result = await blogService.getAllPublished()
    res.json(result)
})

router.get("/:id", async (req, res) => {
    const blog = await blogService.getById(Number(req.params.id))
    if (!blog) return res.status(404).json({ message: "Not found" })
    res.json(blog)
})

router.post("/", async (req, res) => {
    const result = await blogService.create(req.body)
    res.json(result)
})

router.put("/:id", async (req, res) => {
    await blogService.update(Number(req.params.id), req.body)
    res.json({ success: true })
})

router.delete("/:id", async (req, res) => {
    await blogService.delete(Number(req.params.id))
    res.json({ success: true })
})

export default router

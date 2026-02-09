import { Request, Response } from "express"
import { blogService } from "../services/blog.service"

export const blogController = {
    async getAll(req: Request, res: Response) {
        const blogs = await blogService.getAllPublished()
        res.json(blogs)
    },

    async getById(req: Request, res: Response) {
        const id = Number(req.params.id)
        const blog = await blogService.getById(id)

        if (!blog) {
            return res.status(404).json({ message: "Not found" })
        }

        res.json(blog)
    },
}

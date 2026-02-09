import express from "express"
import { tableController } from "../controllers/table.controller"

const router = express.Router()

router.get("/bar/:barId", tableController.getByBar)
router.get("/:id", tableController.getById)
router.post("/", tableController.create)
router.put("/:id", tableController.update)
router.delete("/:id", tableController.delete)

export default router

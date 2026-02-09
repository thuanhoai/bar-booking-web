import express from "express"
import bcrypt from "bcryptjs"

import { pool } from "../config/db"

const router = express.Router()

router.post("/login", async (req, res) => {
    const { email, password } = req.body

    const result = await pool.query(
        `SELECT id, name, email, password_hash, role
         FROM users
         WHERE email = $1 AND role = 'admin'`,
        [email]
    )

    const user = result.rows[0]
    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" })
    }

    const isMatch = await bcrypt.compare(password, user.password_hash)
    if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" })
    }

    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    })
})

export default router

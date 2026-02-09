import { pool } from "../config/db"

const ALLOWED_STATUS = ["pending", "confirmed", "cancelled"]

export const bookingService = {
    /* ================= CREATE ================= */
    async create(data: any) {
        try {
            const result = await pool.query(
                `
                INSERT INTO bookings (
                    bar_id,
                    booking_date,
                    booking_time,
                    people_count,
                    customer_name,
                    customer_phone,
                    customer_note,
                    status,
                    source,
                    created_at
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,'pending','web',NOW())
                RETURNING *
                `,
                [
                    data.bar_id,
                    data.booking_date,
                    data.booking_time,
                    data.people_count,
                    data.customer_name,
                    data.customer_phone,
                    data.customer_note ?? null,
                ]
            )

            return result.rows[0]
        } catch (err) {
            console.error("Create booking error:", err)
            throw err
        }
    },

    /* ================= GET ALL (ADMIN) ================= */
    async getAll(filters: any = {}) {
        const conditions: string[] = []
        const values: any[] = []

        if (filters.bar_id) {
            values.push(filters.bar_id)
            conditions.push(`b.bar_id = $${values.length}`)
        }

        if (filters.status) {
            values.push(filters.status)
            conditions.push(`b.status = $${values.length}`)
        }

        const where =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""

        const result = await pool.query(
            `
            SELECT
                b.id,
                b.booking_date,
                b.booking_time,
                b.people_count,
                b.customer_name,
                b.customer_phone,
                b.customer_note,
                b.status,
                b.source,
                b.created_at,
                json_build_object(
                    'id', bar.id,
                    'name', bar.name
                ) AS bar
            FROM bookings b
            JOIN bars bar ON bar.id = b.bar_id
            ${where}
            ORDER BY b.created_at DESC
            `,
            values
        )

        return result.rows
    },

    /* ================= GET BY ID ================= */
    async getById(id: number) {
        const result = await pool.query(
            `
            SELECT
                b.*,
                json_build_object(
                    'id', bar.id,
                    'name', bar.name,
                    'address', bar.address
                ) AS bar
            FROM bookings b
            JOIN bars bar ON bar.id = b.bar_id
            WHERE b.id = $1
            `,
            [id]
        )

        return result.rows[0] || null
    },

    /* ================= UPDATE STATUS ================= */
    async updateStatus(id: number, status: string) {
        if (!ALLOWED_STATUS.includes(status)) {
            throw new Error("Invalid booking status")
        }

        await pool.query(
            `
            UPDATE bookings
            SET status = $1
            WHERE id = $2
            `,
            [status, id]
        )

        return true
    },

    /* ================= DELETE ================= */
    async delete(id: number) {
        await pool.query(
            `DELETE FROM bookings WHERE id = $1`,
            [id]
        )
        return true
    },
}

import { pool } from "../config/db"

export const tableService = {
    /* ========= GET ALL BY BAR ========= */
    async getByBar(barId: number) {
        const res = await pool.query(
            `
            SELECT *
            FROM tables
            WHERE bar_id = $1
            ORDER BY id DESC
            `,
            [barId]
        )
        return res.rows
    },

    /* ========= GET BY ID ========= */
    async getById(id: number) {
        const res = await pool.query(
            `SELECT * FROM tables WHERE id=$1`,
            [id]
        )
        return res.rows[0]
    },

    /* ========= CREATE ========= */
    async create(data: any) {
        const res = await pool.query(
            `
            INSERT INTO tables
                (bar_id, name, min_people, max_people, is_vip, status)
            VALUES ($1,$2,$3,$4,$5,$6)
            RETURNING *
            `,
            [
                data.bar_id,
                data.name,
                data.min_people,
                data.max_people,
                data.is_vip ?? false,
                data.status ?? "available",
            ]
        )

        return res.rows[0]
    },

    /* ========= UPDATE ========= */
    async update(id: number, data: any) {
        await pool.query(
            `
            UPDATE tables SET
                name=$1,
                min_people=$2,
                max_people=$3,
                is_vip=$4,
                status=$5
            WHERE id=$6
            `,
            [
                data.name,
                data.min_people,
                data.max_people,
                data.is_vip,
                data.status,
                id,
            ]
        )

        return true
    },

    /* ========= DELETE ========= */
    async delete(id: number) {
        await pool.query(`DELETE FROM tables WHERE id=$1`, [id])
        return true
    },
}

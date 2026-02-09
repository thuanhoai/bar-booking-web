import { pool } from "../config/db"

export const blogService = {
    /* ================= PUBLIC ================= */
    async getAllPublished() {
        const result = await pool.query(`
            SELECT
                b.id,
                b.title,
                b.slug,
                b.excerpt,
                b.hero_image AS image,
                b.category,
                to_char(b.published_at, 'DD/MM/YYYY') AS date,
                b.read_time::int AS "readTime"
            FROM blogs b
            WHERE b.status = 'published'
            ORDER BY b.published_at DESC
        `)

        return result.rows
    },

    /* ================= ADMIN ================= */
    async getAllAdmin() {
        const result = await pool.query(`
            SELECT
                b.id,
                b.title,
                b.slug,
                b.excerpt,
                b.hero_image AS image,
                b.category,
                b.status,
                to_char(b.published_at, 'DD/MM/YYYY') AS date,
                b.read_time::int AS "readTime"
            FROM blogs b
            ORDER BY b.created_at DESC
        `)

        return result.rows
    },

    async getById(id: number) {
        const result = await pool.query(
            `
            SELECT
                b.id,
                b.title,
                b.slug,
                b.excerpt,
                b.hero_image AS image,
                b.category,
                b.status,
                to_char(b.published_at, 'DD/MM/YYYY') AS date,
                b.read_time::int AS "readTime",
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'heading', s.heading,
                                'content', s.content,
                                'image', s.image,
                                'sortOrder', s.sort_order
                            )
                            ORDER BY s.sort_order
                        )
                        FROM blog_sections s
                        WHERE s.blog_id = b.id
                          AND s.status = 'active'
                    ),
                    '[]'
                ) AS sections
            FROM blogs b
            WHERE b.id = $1
            `,
            [id]
        )

        return result.rows[0]
    },

    async create(data: any) {
        const client = await pool.connect()
        try {
            await client.query("BEGIN")

            const blogRes = await client.query(
                `
                INSERT INTO blogs (
                    title,
                    slug,
                    excerpt,
                    hero_image,
                    category,
                    read_time,
                    status,
                    published_at,
                    created_at
                )
                VALUES ($1,$2,$3,$4,$5,$6,'published',NOW(),NOW())
                RETURNING id
                `,
                [
                    data.title,
                    data.slug,
                    data.excerpt,
                    data.image,
                    data.category,
                    data.readTime,
                ]
            )

            const blogId = blogRes.rows[0].id

            for (let i = 0; i < data.sections.length; i++) {
                const s = data.sections[i]
                await client.query(
                    `
                    INSERT INTO blog_sections
                    (blog_id, heading, content, image, sort_order, status)
                    VALUES ($1,$2,$3,$4,$5,'active')
                    `,
                    [blogId, s.heading, s.content, s.image ?? null, i]
                )
            }

            await client.query("COMMIT")
            return { id: blogId }
        } catch (e) {
            await client.query("ROLLBACK")
            throw e
        } finally {
            client.release()
        }
    },

    /* 🔥 FIX CHÍNH Ở ĐÂY */
    async update(id: number, data: any) {
        const client = await pool.connect()
        try {
            await client.query("BEGIN")

            await client.query(
                `
                UPDATE blogs SET
                    title=$1,
                    slug=$2,
                    excerpt=$3,
                    hero_image=$4,
                    category=$5,
                    read_time=$6,
                    updated_at=NOW()
                WHERE id=$7
                `,
                [
                    data.title,
                    data.slug,
                    data.excerpt,
                    data.image,
                    data.category,
                    data.readTime,
                    id,
                ]
            )

            await client.query(
                `DELETE FROM blog_sections WHERE blog_id=$1`,
                [id]
            )

            for (let i = 0; i < data.sections.length; i++) {
                const s = data.sections[i]
                await client.query(
                    `
                    INSERT INTO blog_sections
                    (blog_id, heading, content, image, sort_order, status)
                    VALUES ($1,$2,$3,$4,$5,'active')
                    `,
                    [id, s.heading, s.content, s.image ?? null, i]
                )
            }

            await client.query("COMMIT")
            return true
        } catch (e) {
            await client.query("ROLLBACK")
            throw e
        } finally {
            client.release()
        }
    },

    async delete(id: number) {
        await pool.query(`DELETE FROM blogs WHERE id=$1`, [id])
        return true
    },
}

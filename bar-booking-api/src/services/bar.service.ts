import { pool } from "../config/db"

export const barService = {
    /* ================= GET ALL ================= */
    async getAll() {
        const result = await pool.query(`
            SELECT
                b.id,
                b.name,
                b.slug,
                b.address,
                b.lat,
                b.lng,
                b.type,
                b.price_range AS "priceRange",
                b.partner_status AS "partnerStatus",
                b.rating_avg AS rating,
                b.booking_count AS "bookingCount",
                d.name AS district,
                p.name AS city,
                (
                    SELECT bi.url
                    FROM bar_images bi
                    WHERE bi.bar_id = b.id
                      AND bi.is_cover = true
                    ORDER BY bi.sort_order
                    LIMIT 1
                ) AS image
            FROM bars b
            JOIN districts d ON b.district_code = d.code
            JOIN provinces p ON b.province_code = p.code
            ORDER BY b.id DESC
        `)

        return result.rows
    },

    /* ================= GET BY ID ================= */
    async getById(id: number) {
        const result = await pool.query(
            `
            SELECT
                b.id,
                b.name,
                b.slug,
                b.description,
                b.address,

                b.province_code,
                b.district_code,

                b.lat,
                b.lng,
                b.type,
                b.price_range AS "priceRange",
                b.partner_status AS "partnerStatus",
                b.rating_avg AS rating,
                b.booking_count AS "bookingCount",
                d.name AS district,
                p.name AS city,

                /* cover image */
                (
                    SELECT bi.url
                    FROM bar_images bi
                    WHERE bi.bar_id = b.id
                      AND bi.is_cover = true
                    ORDER BY bi.sort_order
                    LIMIT 1
                ) AS image,

                /* gallery images */
                COALESCE(
                    (
                        SELECT json_agg(bi.url ORDER BY bi.sort_order)
                        FROM bar_images bi
                        WHERE bi.bar_id = b.id
                    ),
                    '[]'
                ) AS images,

                /* opening hours */
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'day', oh.day_of_week,
                                'open', to_char(oh.open_time, 'HH24:MI'),
                                'close', to_char(oh.close_time, 'HH24:MI')
                            )
                            ORDER BY oh.day_of_week
                        )
                        FROM bar_opening_hours oh
                        WHERE oh.bar_id = b.id
                    ),
                    '[]'
                ) AS "openingHours",

                /* ===== BAR SECTIONS ===== */
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', bs.id,
                                'title', bs.title,
                                'content', bs.content,
                                'sortOrder', bs.sort_order,
                                'status', bs.status
                            )
                            ORDER BY bs.sort_order
                        )
                        FROM bar_sections bs
                        WHERE bs.bar_id = b.id
                          AND bs.status = 'active'
                    ),
                    '[]'
                ) AS sections

            FROM bars b
            JOIN districts d ON b.district_code = d.code
            JOIN provinces p ON b.province_code = p.code
            WHERE b.id = $1
            `,
            [id]
        )

        return result.rows[0]
    },

    /* ================= CREATE ================= */
    async create(data: any) {
        const client = await pool.connect()
        try {
            await client.query("BEGIN")

            const barRes = await client.query(
                `
                INSERT INTO bars (
                    name,
                    slug,
                    description,
                    address,
                    province_code,
                    district_code,
                    lat,
                    lng,
                    type,
                    price_range,
                    partner_status,
                    rating_avg,
                    booking_count,
                    status
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
                RETURNING id
                `,
                [
                    data.name,
                    data.slug,
                    data.description,
                    data.address,
                    data.province_code,
                    data.district_code,
                    data.lat,
                    data.lng,
                    data.type,
                    data.price_range,
                    data.partner_status,
                    data.rating_avg ?? 0,
                    data.booking_count ?? 0,
                    "active",
                ]
            )

            const barId = barRes.rows[0].id

            /* images */
            for (let i = 0; i < (data.images || []).length; i++) {
                await client.query(
                    `
                    INSERT INTO bar_images (bar_id, url, is_cover, sort_order)
                    VALUES ($1,$2,$3,$4)
                    `,
                    [barId, data.images[i], i === 0, i]
                )
            }

            /* opening hours */
            for (const oh of data.openingHours || []) {
                await client.query(
                    `
                    INSERT INTO bar_opening_hours
                    (bar_id, day_of_week, open_time, close_time, is_closed)
                    VALUES ($1,$2,$3,$4,false)
                    `,
                    [barId, oh.day, oh.open, oh.close]
                )
            }

            /* sections */
            for (const s of data.sections || []) {
                await client.query(
                    `
                    INSERT INTO bar_sections
                    (bar_id, title, content, sort_order, status)
                    VALUES ($1,$2,$3,$4,$5)
                    `,
                    [barId, s.title, s.content, s.sort_order ?? 0, s.status ?? "active"]
                )
            }

            await client.query("COMMIT")
            return { id: barId }
        } catch (e) {
            await client.query("ROLLBACK")
            throw e
        } finally {
            client.release()
        }
    },

    /* ================= UPDATE ================= */
    async update(id: number, data: any) {
        const client = await pool.connect()
        try {
            await client.query("BEGIN")

            await client.query(
                `
                UPDATE bars SET
                    name=$1,
                    slug=$2,
                    description=$3,
                    address=$4,
                    province_code=$5,
                    district_code=$6,
                    lat=$7,
                    lng=$8,
                    type=$9,
                    price_range=$10,
                    partner_status=$11,
                    rating_avg=$12,
                    booking_count=$13
                WHERE id=$14
                `,
                [
                    data.name,
                    data.slug,
                    data.description,
                    data.address,
                    data.province_code,
                    data.district_code,
                    data.lat,
                    data.lng,
                    data.type,
                    data.price_range,
                    data.partner_status,
                    data.rating_avg ?? 0,
                    data.booking_count ?? 0,
                    id,
                ]
            )

            /* reset relations */
            await client.query(`DELETE FROM bar_images WHERE bar_id=$1`, [id])
            await client.query(`DELETE FROM bar_opening_hours WHERE bar_id=$1`, [id])
            await client.query(`DELETE FROM bar_sections WHERE bar_id=$1`, [id])

            /* images */
            for (let i = 0; i < (data.images || []).length; i++) {
                await client.query(
                    `
                    INSERT INTO bar_images (bar_id, url, is_cover, sort_order)
                    VALUES ($1,$2,$3,$4)
                    `,
                    [id, data.images[i], i === 0, i]
                )
            }

            /* opening hours */
            for (const oh of data.openingHours || []) {
                await client.query(
                    `
                    INSERT INTO bar_opening_hours
                    (bar_id, day_of_week, open_time, close_time, is_closed)
                    VALUES ($1,$2,$3,$4,false)
                    `,
                    [id, oh.day, oh.open, oh.close]
                )
            }

            /* sections */
            for (const s of data.sections || []) {
                await client.query(
                    `
                    INSERT INTO bar_sections
                    (bar_id, title, content, sort_order, status)
                    VALUES ($1,$2,$3,$4,$5)
                    `,
                    [id, s.title, s.content, s.sort_order ?? 0, s.status ?? "active"]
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

    /* ================= DELETE ================= */
    async delete(id: number) {
        await pool.query(`DELETE FROM bars WHERE id=$1`, [id])
        return true
    },
}

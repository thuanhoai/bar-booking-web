import express from "express"
import cors from "cors"
import barRoutes from "./routes/bar.routes"
import bookingRoutes from "./routes/booking.routes"
import blogRoutes from "./routes/blog.routes"
const app = express()

app.use(cors({
    origin: "http://localhost:5173",
}))

app.use(express.json())

app.use("/api/bars", barRoutes)
app.use("/api/bookings", bookingRoutes)
app.use("/api/blog", blogRoutes)
export default app

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv"
import { dbContion } from "./config/db.js";

import userRoute from "./routes/users.routes.js"
import reelRoute from "./routes/reels.routes.js"


dotenv.config({
    path:"./.env"
})




const app = express();
//database Called
dbContion()
.then(() => {
    app.listen(process.env.PORT, () => console.log(`server is running on port ${process.env.PORT}`))
})
.catch((err) => console.log(err))





app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}))
app.use(express.urlencoded({extended: true}))




//users routes declear


app.use("/api/v1/users", userRoute)
app.use("/api/v1/reels", reelRoute)



export {app}
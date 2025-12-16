import express from "express"
import type { Application, Request, Response } from "express"
import cors from "cors"
import helmet from "helmet"
import compression from "compression"
import routes from "./common/routes.ts"
import morgan from "morgan"
import session from "express-session"
import SQLiteStore from "connect-sqlite3"

import unknownEndpoint from "./middlewares/unknownEndpoint.ts"

// to use env variables
import "./common/env.ts"

declare module "express-session" {
    interface SessionData {
        userId: number
    }
}

const app: Application = express()
// middleware
app.disable("x-powered-by")
app.use(cors())
app.use(helmet())
app.use(compression())
app.use(morgan("combined"))
app.use(
    express.urlencoded({
        extended: true,
        limit: process.env.REQUEST_LIMIT || "100kb",
    }),
)
app.use(express.json())
app.use(
    session({
        store: new (SQLiteStore(session))({
            db: "sessions.sqlite", // session 存檔
            dir: "./db", // 資料夾
            table: "sessions",
        }) as any,
        secret: "your-secret-key", // session 簽名用
        resave: false, // 沒有修改 session 不重存
        saveUninitialized: false, // 未初始化 session 不存
        cookie: {
            maxAge: 1000 * 60 * 60 * 24, // 1 天
            httpOnly: true,
            secure: false, // production 下改 true
            sameSite: "lax",
        },
    }),
)

// health check
app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        "health-check": "OK: top level api working",
    })
})

app.use("/v1", routes)

// Handle unknown endpoints
app.use("*", unknownEndpoint)

export default app

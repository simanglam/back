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
import path from "path"

console.log(process.env.SESSION_DB_FILE)

declare module "express-session" {
    interface SessionData {
        userId: number
    }
}


const corsOptions: cors.CorsOptions = {
  origin: "https://tunnel.example.com",   // ❗不能 *
  credentials: true,                   // ❗cookie 必須
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};


const app: Application = express()
// middleware
app.disable("x-powered-by")
app.set('trust proxy', 1);
const allowlist = [
  "https://tunnel.simanglam.com",
  "https://hci.simanglam.com"
];

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowlist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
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
            db: process.env.SESSION_DB_FILE, // session 存檔
            dir: process.env.SESSION_DB_DIR, // 資料夾
            table: process.env.SESSION_DB_TABLE,
        }) as any,
        secret: process.env.SESSION_SECRET, // session 簽名用
        resave: false, // 沒有修改 session 不重存
        saveUninitialized: false, // 未初始化 session 不存
        cookie: {
            maxAge: 1000 * 60 * 60 * 24, // 1 天
            httpOnly: true,
            secure: true, // production 下改 true
            sameSite: "none",       // 跨子網域必須
            domain: ".simanglam.com" // ✅ 注意前面的點
        },
    }),
)

app.get("/v1/uploads/:filename", (req, res) => {
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  const filePath = path.resolve("uploads", req.params.filename);
  res.sendFile(filePath);
});


// health check
app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        "health-check": "OK: top level api working",
    })
})

import os from "os"

app.get("/health", (req, res) => {
  const usage = process.memoryUsage()

  res.json({
    status: "ok",
    time: new Date().toISOString(),
    uptime: process.uptime(),
    loadavg: os.loadavg(),
    memory: {
      rss: usage.rss,
      heapUsed: usage.heapUsed,
    },
    pid: process.pid,
  })
})

app.use("/v1", routes)

// Handle unknown endpoints
app.use("*", unknownEndpoint)

export default app

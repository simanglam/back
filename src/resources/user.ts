import { prisma } from "../prisma.ts"
import { Router } from "express"
import type { Request, Response } from "express"
import { upload } from "../middlewares/uploads.ts"
import requireLogin from "../middlewares/requireLogin.ts"

type userCreateReq = {
    email: string
    password: string
}

type userProfileNameReq = {
    name: string
}

type userUrlParam = {
    userId: string
}

const userRouter: Router = Router()

userRouter.put("/:userId/profile/image", requireLogin, upload.single("image"), async (req: Request<userUrlParam>, res) => {
    const userId = Number(req.params.userId) // 或從 JWT 來
    if (req.session.userId != userId)
        return res.sendStatus(401)
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" })
        }

        const imageUrl = `/uploads/${req.file.filename}`

        const profile = await prisma.userProfile.update({
            where: { userId: Number(userId) },
            data: {
                imageUrl: imageUrl
            }
        })

        res.json(profile)
    } catch (e) {
        console.log(e)
        res.status(500).json({ error: "Upload failed" })
    }
})

userRouter.put("/:userId/profile/name", requireLogin, async (req: Request<userUrlParam, any, userProfileNameReq>, res: Response) => {
    if (!req.body.name) {
        res.status(400).json({ error: "No name specify" })
        return
    }
    const userId = Number(req.params.userId) // 或從 JWT 來
    if (req.session.userId != userId)
        return res.sendStatus(401)
    try {

        const data = await prisma.userProfile.upsert({
            where: { userId: userId },
            update: {
                nickname: req.body.name,
            },
            create: {
                userId: Number(userId),
                nickname: req.body.name,
            },
            select: { nickname: true },
        })

        res.status(200).json(data)
    } catch (e) {
        console.log(e)
        res.status(500)
    }
})

userRouter.get("/:userId/requests", requireLogin, async (req: Request<userUrlParam>, res: Response) => {
    if (req.session.userId != Number(req.params.userId))
        return res.status(401).json({"error": "unauth"})
    try {
        const data = await prisma.user.findUnique({
            where: { id: Number(req.params.userId) },
            include: {
                attendedRequests: {
                    include: {
                        request: true,
                    },
                },
            },
        })
        res.status(200).json(data)
    } catch (e) {
        console.log(e)
        res.status(500).json({"error": "internal error"})
    }
})

userRouter.get("/:userId", requireLogin, async (req: Request<userUrlParam>, res: Response) => {
    try {
        const result = await prisma.user.findUnique({
            where: {
                id: Number(req.params.userId),
            },
            select: {
                email: true,
                profile: {
                    select: {
                        nickname: true,
                        imageUrl: true
                    }
                },
            },
        })
        res.status(200).json(result)

    } catch {
        res.status(404).json({ messages: "user not found" })
    }
    res.send()
})

userRouter.post("/", async (req: Request<{ body: userCreateReq }>, res: Response) => {
    if (!req.body?.email || !req.body?.password) {
        res.status(400).json({
            error: "missing body",
        })
        return
    }
    try {
        const result = await prisma.user.create({
            data: {
                email: req.body.email,
                password: req.body.password,
                profile: {
                    create: {
                        nickname: req.body.email
                    }
                }
            },
        })
        res.status(200)
    } catch {
        res.status(400).json({ error: "Email already sing up" })
    }
    res.send()
})

export default userRouter

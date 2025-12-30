import { prisma } from "../prisma.ts"
import { Router } from "express"
import type { Request, Response } from "express"
import { Prisma, Location } from "../../generated/prisma/browser.ts"
import requireLogin from "../middlewares/requireLogin.ts"
import { time } from "node:console"

type requestCreateReq = {
    from: Location
    to: Location
    time: string
    money: number
    estAttendee: number
}

type requestUrlParam = {
    requestId: string
}

const requestRouter: Router = Router()

requestRouter.get("/", async (req: Request, res: Response) => {
    const startOfTheDay = new Date()
    startOfTheDay.setHours(0, 0, 0, 0)
    const data = await prisma.request.findMany({
        where: {
            time: {
                gte: startOfTheDay,
            },
        },
        select: {
            id: true,
            from: true,
            to: true,
            money: true,
            estAttendee: true,
            time: true,
            attendee: {
                select: {
                    user: {
                        select: {
                            id: true,
                            profile: {
                                select: {
                                    imageUrl: true,
                                    bio: true,
                                    nickname: true
                                },
                            },
                        },
                    },
                },
            },
        },
        orderBy: {
            time: "asc",
        },
    })
    const notFull = data
        .filter((r) => r.attendee.length < r.estAttendee)
        .map((value) => {
            return {
                ...value,
                isAttendee: req.session.userId
                    ? value.attendee.filter((r) => r.user.id == req.session.userId).length != 0
                    : false,
            }
        })
    res.status(200)
    res.json(notFull)
})

requestRouter.post("/", requireLogin, async (req: Request<any, any, requestCreateReq>, res: Response) => {
    const userId = req.session.userId
    const body = req.body
    if (!body.estAttendee || !body.from || !body.to || !body.time || !body.money)
        return res.status(400).json({ error: "body missing" })

    if (!(body.from in Location) || !(body.to in Location)) return res.status(400).json({ error: "invaild location" })

    const data = await prisma.request.create({
        data: {
            from: body.from,
            to: body.to,
            money: body.money,
            time: new Date(body.time),
            estAttendee: body.estAttendee,
            organizerId: userId,
            attendee: {
                create: {
                    user: {
                        connect: {
                            id: userId,
                        },
                    },
                },
            },
        },
    })
    res.status(200)
    res.json("ok")
})

requestRouter.get("/:requestId", requireLogin, async (req: Request<requestUrlParam>, res: Response) => {
    const requestId = Number(req.params.requestId)
    const data = await prisma.request.findUnique({
        where: {
            id: requestId,
        },
        select: {
            id: true,
            from: true,
            to: true,
            time: true,
            attendee: {
                select: {
                    user: {
                        select: {
                            id: true,
                            profile: {
                                select: {
                                    imageUrl: true,
                                    bio: true,
                                    nickname: true
                                },
                            },
                        },
                    },
                    arrival: true,
                },
            },
        },
    })
    res.status(200)
    res.json(data)
})

requestRouter.post("/:requestId/attend", requireLogin, async (req: Request<requestUrlParam>, res: Response) => {
    const requestId = Number(req.params.requestId)
    const userId = req.session.userId
    try {
        // 使用 connectOrCreate 避免重複加入
        const data = await prisma.request.update({
            where: { id: requestId },
            data: {
                attendee: {
                    connectOrCreate: {
                        where: { requestId_userId: { requestId, userId } },
                        create: { userId },
                    },
                },
            },
        })

        res.status(200).json(data)
    } catch (err) {
        console.error(err)
        res.status(400).json({ error: "Cannot join request" })
    }
})

requestRouter.post("/:requestId/arrive", requireLogin, async (req: Request<requestUrlParam>, res: Response) => {
    const requestId = Number(req.params.requestId)
    const userId = req.session.userId
    try {
        const data = await prisma.request.update({
            where: { id: requestId },
            data: {
                attendee: {
                    update: {
                        where: {
                            requestId_userId: {
                                requestId,
                                userId,
                            },
                        },
                        data: {
                            arrival: true
                        },
                    },
                },
            },
        })

        res.status(200).json(data)
    } catch (err) {
        console.log(err)
        res.status(400).json({ error: "Cannot arrive request" })
    }
})

export default requestRouter

import { Router } from 'express'
import type { Request, Response } from 'express'
import userRouter from '../resources/user.ts';
import requestRouter from '../resources/request.ts';
import { prisma } from '../prisma.ts';
import session from 'express-session';

const router: Router = Router()

type loginBody = {
    email: string
    password: string
}

router.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        "Hello": "world"
    })
})

router.get('/login', async (req: Request<loginBody, any, loginBody, loginBody>, res: Response) => {
    console.log(req.query)
    if (req.session.userId)
        return res.status(200).json({"id": req.session.userId, "messages": "already login"})
    res.status(401).json({"error": ''})
})

router.post('/login', async (req: Request<any, any, loginBody>, res: Response) => {
    if (!req.body.email || !req.body.password){
        return res.status(400).json({"error": "body error"})
    }
    if (req.session.userId)
        return res.status(200).json({"id": req.session.userId, "messages": "already login"})
        const data = await prisma.user.findUnique({
            where: {
                email: req.body.email,
                password: req.body.password
            }
        })
        if (!data)
            return res.status(401).json({"error": "no user found"})
        req.session.userId = data.id
    
    res.status(200).json({"id": data.id})
})

router.post('/logout', async (req: Request<any, any, loginBody>, res: Response) => {
    req.session.destroy(() => {
        res.sendStatus(200)
    })
})


router.use('/user', userRouter)
router.use('/request', requestRouter)

export default router

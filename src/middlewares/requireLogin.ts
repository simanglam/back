import type { Request, Response, NextFunction } from "express"


function requireLogin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Unauthorized" })
  }
  next()
}

export default requireLogin;
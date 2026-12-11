import { expressjwt } from "express-jwt"
import { Request } from "express"
import { JwtPayload } from "jsonwebtoken"
import { Config } from "../config"
import { AuthCookie, IRefreshTokenPayload } from "../types"
import { AppDataSource } from "../config/data-source"
import { RefreshToken } from "../entities/RefreshToken"
import logger from "../config/logger"

export default expressjwt({
    secret: Config.REFRESH_TOKEN_SECRET!,
    algorithms: ["HS256"],
    getToken(req: Request) {
        const { refreshToken } = req.cookies as AuthCookie
        return refreshToken
    },

    async isRevoked(req: Request, token) {
        try {
            const refreshTokenRepo = AppDataSource.getRepository(RefreshToken)
            const refreshToken = await refreshTokenRepo.findOne({
                where: {
                    id: Number((token?.payload as IRefreshTokenPayload).id),
                    user: { id: Number((token?.payload as JwtPayload).sub) },
                },
            })

            return refreshToken === null
        } catch (error) {
            logger.error("Error while getting the refresh token", {
                id: (token?.payload as IRefreshTokenPayload).id,
            })
        }

        return true
    },
})

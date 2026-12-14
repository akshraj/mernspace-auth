import { JwtPayload, sign } from "jsonwebtoken"
import createHttpError from "http-errors"
import { Config } from "../config"
import { User } from "../entities/User"
import { Repository } from "typeorm"
import { RefreshToken } from "../entities/RefreshToken"

export class TokenService {
    constructor(private refreshTokenRepository: Repository<RefreshToken>) {}
    getAccessToken(jwtPayload: JwtPayload) {
        let privateKey: string
        if (!Config.PRIVATE_KEY) {
            const err = createHttpError(500, "Secret key is not set")
            throw err
        }

        try {
            privateKey = Config.PRIVATE_KEY
        } catch (error) {
            const err = createHttpError(500, "Error while reading private key")
            throw err
        }
        const accessToken = sign(jwtPayload, privateKey, {
            algorithm: "RS256",
            expiresIn: "1h",
            issuer: "auth-service",
        })

        return accessToken
    }

    getRefreshToken(jwtPayload: JwtPayload) {
        const refreshToken = sign(jwtPayload, Config.REFRESH_TOKEN_SECRET!, {
            algorithm: "HS256",
            expiresIn: "1y",
            issuer: "auth-service",
            jwtid: String(jwtPayload.id),
        })

        return refreshToken
    }

    async persistRefreshToken(user: User) {
        const MS_IN_YEAR = 1000 * 60 * 60 * 24 * 365 // 1Year
        return await this.refreshTokenRepository.save({
            user,
            expiresAt: new Date(Date.now() + MS_IN_YEAR),
        })
    }

    async deleteRefreshToken(tokenId: number) {
        return await this.refreshTokenRepository.delete({
            id: tokenId,
        })
    }
}

// Refresh Token Strategy
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../../../prisma/prisma.service.js";
import { Request } from "express";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import bcrypt from 'bcrypt'

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
    Strategy,
    'jwt-refresh'
) {
    constructor(
        private prisma: PrismaService,
        private configService: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_REFRESH_SECRET')!,
            passReqToCallback: true,
        })
    }

    // validate refresh token
    async validate(req: Request, payload: { sub: string, email: string }) {
        console.log("RefreshTokenStrategy.validate called");
        console.log("Paylod", { sub: payload.sub, email: payload.email });

        const authHeader = req.headers.authorization;
        if (!authHeader) {
            console.log("No authorization header found");
            throw new UnauthorizedException("Refresh token not provided")
        }

        const refreshToken = authHeader.replace('Bearer', '').trim()
        if (!refreshToken) {
            throw new UnauthorizedException(
                "Refresh token is empty after expiration"
            )
        }

        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                id: true,
                email: true,
                role: true,
                refreshToken: true,
            }
        })

        if (!user || !user.refreshToken) {
            throw new UnauthorizedException("Invalid refresh token")
        }

        const refreshTokenMatches = await bcrypt.compare(
            refreshToken,
            user.refreshToken
        );
        if (!refreshTokenMatches) {
            throw new UnauthorizedException("Invalid refresh does not match")
        }

        return {
            id: user.id,
            email: user.email,
            role: user.role
        }
    }
}
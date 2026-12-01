import { ApiProperty } from "@nestjs/swagger"
import { Role } from "../../../../generated/prisma/index.js"

export class AuthResponseDto {
    @ApiProperty({
        description: 'Access token for authentication',
        example: 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0'
    })
    accessToken: string

    @ApiProperty({
        description: 'Refresh token for obtaining new access token',
        example: 'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0'
    })
    refreshToken: string

    @ApiProperty({
        description: 'Authenticated user information',
        example: {
            id: 'user-123',
            email: 'johndoe@gmail.com',
            firstName: 'John',
            lastName: 'Doe',
            role: 'USER'
        }
    })
    user: {
        id: string
        email: string
        firstName: string | null
        lastName: string | null
        role: Role
    }
}
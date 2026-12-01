import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, Matches, MinLength } from "class-validator";

export class ChangePasswordDto {
    @ApiProperty({
        description: 'New password for the user',
        example: 'NewP@ssw0rd!'
    })
    @IsString()
    @IsNotEmpty({ message: 'New password must not be empty' })
    currentPassword: string

    @ApiProperty({
        description: 'New password for the user',
        example: 'NewP@ssw0rd!',
        minLength: 8
    })
    @IsString()
    @IsNotEmpty({ message: 'New password must not be empty' })
    @MinLength(8, { message: 'New password must be at least 8 characters long' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        {
            message: 'New password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character'
        }
    )
    newPassword: string
}
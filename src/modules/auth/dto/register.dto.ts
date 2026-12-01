import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from "class-validator";

export class RegisterDto {
    @ApiProperty({
        description: 'User email address',
        example: 'johndoe@gmail.com',
    })
    @IsEmail({}, { message: "Please provide a valid email address" })
    @IsNotEmpty({ message: "Email is required" })
    email: string

    @ApiProperty({
        description: 'User password',
        example: 'StrongP@ssw0rd!',
    })
    @IsString()
    @IsNotEmpty({ message: "Password is required" })
    @MinLength(8, { message: "Password must be at least 8 characters long" })
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
        message: 'Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character'
    })
    password: string

    @ApiProperty({
        description: 'User first name',
        example: 'John',
        required: false
    })
    @IsOptional()
    @IsString()
    firstName?: string

    @ApiProperty({
        description: 'User last name',
        example: 'Doe',
        required: false
    })
    @IsOptional()
    @IsString()
    lastName?: string
}
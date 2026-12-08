import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateProductDto {
    @ApiProperty({
        description: 'The name of the product',
        example: 'Wireless Mouse',
        maxLength: 200
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    name: string

    @ApiProperty({
        description: 'A brief description of the product',
        example: 'A high-quality wireless mouse with ergonomic design.',
        required: false
    })
    @IsString()
    @IsOptional()
    description?: string

    @ApiProperty({
        description: 'The price of the product in USD',
        example: 29.99,
        minimum: 0
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Type(() => Number)
    price: number

    @ApiProperty({
        description: 'The stock quantity of the product',
        example: 100,
        minimum: 0
    })
    @IsNumber()
    @Min(0)
    @Type(() => Number)
    stock: number

    @ApiProperty({
        description: 'Stock keeping unit (SKU) of the product',
        example: 'WM-12345',
        maxLength: 50
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    sku: string

    @ApiProperty({
        description: 'The URL of the product image',
        example: 'https://example.com/images/wireless-mouse.jpg',
        required: false
    })
    @IsString()
    @IsOptional()
    imageUrl?: string

    @ApiProperty({
        description: 'Category ID',
        example: 'd483c0c9-5998-4f9f-84cf-39fc3367e765',
        required: false
    })
    @IsString()
    @IsOptional()
    categoryId?: string

    @ApiProperty({
        description: 'Indicates whether the product is active or not',
        example: true,
        default: true,
        required: false
    })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean
}
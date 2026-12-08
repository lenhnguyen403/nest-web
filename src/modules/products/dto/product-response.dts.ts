import { ApiProperty } from "@nestjs/swagger";

export class ProductResponseDto {
    @ApiProperty({
        description: 'The unique identifier of the product',
        example: '123e4567-e89b-12d3-a456-426614174000'
    })
    id: string;
    
    @ApiProperty({
        description: 'The name of the product',
        example: 'Wireless Mouse'
    })
    name: string;
    
    @ApiProperty({
        description: 'The description of the product',
        example: 'A high-quality wireless mouse with ergonomic design.',
        nullable: true
    })
    description: string | null;

    @ApiProperty({
        description: 'The price of the product in USD',
        example: 29.99
    })
    price: number;

    @ApiProperty({
        description: 'The stock quantity of the product',
        example: 100
    })
    stock: number;

    @ApiProperty({
        description: 'The stock keeping unit (SKU) of the product',
        example: 'WM-12345'
    })
    sku: string;    

    @ApiProperty({
        description: 'The URL of the product image',
        example: 'https://example.com/images/wireless-mouse.jpg',
        nullable: true
    })
    imageUrl: string | null;

    @ApiProperty({
        description: 'Category ID',
        example: 'd483c0c9-5998-4f9f-84cf-39fc3367e765',
    })
    categoryId: string | null;

    @ApiProperty({
        description: 'Indicates whether the product is active or not',
        example: true
    })
    isActive: boolean;

    @ApiProperty({
        description: 'The date and time when the product was created',
        example: '2023-01-01T12:00:00Z'
    })
    createdAt: Date;

    @ApiProperty({
        description: 'The date and time when the product was last updated',
        example: '2023-01-02T12:00:00Z'
    })
    updatedAt: Date;
}
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProductsService } from './products.service.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { Roles } from '../../common/decorators/role.decorator.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ProductResponseDto } from './dto/product-response.dts.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Role } from '@prisma/client';

@ApiTags('products')
@Controller('products')
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    // Create
    @Post()
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new product (Admin only)' })
    @ApiBody({ type: CreateProductDto })
    @ApiResponse({
        status: 201,
        description: 'The product has been successfully created.',
        type: ProductResponseDto
    })
    @ApiResponse({
        status: 409,
        description: 'A product with the same SKU already exists.'
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Admin role required'
    })
    async createProduct(@Body() createProductDto: CreateProductDto): Promise<ProductResponseDto> {
        return await this.productsService.create(createProductDto);
    }

    // Get all products
    @Get()
    @ApiOperation({ summary: 'Get all products' })
    @ApiResponse({
        status: 200,
        description: 'List of all products with pagination.',
        schema: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/ProductResponseDto' }
                },
                meta: {
                    type: 'object',
                    properties: {
                        total: { type: 'number' },
                        page: { type: 'number' },
                        limit: { type: 'number' },
                        totalPages: { type: 'number' }
                    }
                }
            }
        }
    })
    async getAllProducts(@Query() query: QueryProductDto) {
        return await this.productsService.findAll(query);
    }

    //Get product by id
    @Get(':id')
    @ApiOperation({ summary: 'Get a product by ID' })
    @ApiResponse({
        status: 200,
        description: 'The product details.',
        type: ProductResponseDto
    })
    @ApiResponse({
        status: 404,
        description: 'Product not found.'
    })
    async getProductById(@Param('id') id: string): Promise<ProductResponseDto> {
        return await this.productsService.findOne(id);
    }

    // Update a product
    @Patch(':id')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update a product by ID (Admin only)' })
    @ApiBody({ type: UpdateProductDto })
    @ApiResponse({
        status: 200,
        description: 'The product has been successfully updated.',
        type: ProductResponseDto
    })
    @ApiResponse({
        status: 404,
        description: 'Product not found.'
    })
    @ApiResponse({
        status: 409,
        description: 'A product with the same SKU already exists.'
    })
    async updateProduct(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
        return await this.productsService.update(id, updateProductDto);
    }

    // Update product stock
    @Patch(':id/stock')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update the stock of a product by ID (Admin only)' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                quantity: {
                    type: 'number',
                    description: 'Stock adjustment (positive to add, negative to subtract)',
                    example: 10
                }
            },
            required: ['quantity']
        }
    })
    @ApiResponse({
        status: 200,
        description: 'The product stock has been successfully updated.',
        type: ProductResponseDto
    })
    @ApiResponse({
        status: 400,
        description: 'Insufficient stock.'
    })
    @ApiResponse({
        status: 404,
        description: 'Product not found.'
    })
    async updateStock(@Param('id') id: string, @Body('quantity') quantity: number): Promise<ProductResponseDto> {
        return await this.productsService.updateStock(id, quantity);
    }

    // Remove a product
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Delete a product by ID (Admin only)' })
    @ApiResponse({
        status: 200,
        description: 'The product has been successfully deleted.'
    })
    @ApiResponse({
        status: 404,
        description: 'Product not found.'
    })
    @ApiResponse({
        status: 400,
        description: 'Cannot delete product in active orders.'
    })
    async deleteProduct(@Param('id') id: string): Promise<{message: string}> {
      return await this.productsService.delete(id);
    }
}
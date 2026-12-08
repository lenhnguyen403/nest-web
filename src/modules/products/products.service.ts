import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ProductResponseDto } from './dto/product-response.dts.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma, Product, Category } from '../../../generated/prisma/edge.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

type ProductWithCategory = Prisma.ProductGetPayload<{
    include: { category: true }
}>

@Injectable()
export class ProductsService {
    constructor(private prisma: PrismaService) { }

    async create(createProductDto: CreateProductDto): Promise<ProductResponseDto> {
        const existingProduct = await this.prisma.product.findUnique({
            where: {
                sku: createProductDto.sku
            }
        });

        if (existingProduct) {
            throw new ConflictException(`Product with SKU ${createProductDto.sku} already exists.`);
        }

        const product = await this.prisma.product.create({
            data: {
                sku: createProductDto.sku,
                name: createProductDto.name,
                description: createProductDto.description,
                stock: createProductDto.stock,
                price: new Prisma.Decimal(createProductDto.price),
                imageUrl: createProductDto.imageUrl,
                category: {
                    connect: {
                        id: createProductDto.categoryId,
                    },
                },
            },
            include: {
                category: true
            }
        })

        return this.formatProduct(product);
    }

    private formatProduct(
        product: ProductWithCategory,
    ): ProductResponseDto {
        return {
            ...product,
            price: Number(product.price),
            categoryId: product.category.id,
        }
    }

    async findAll(queryDto: QueryProductDto): Promise<{
        data: ProductResponseDto[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        }
    }> {
        const { category, isActive, search, page = 1, limit = 10 } = queryDto;

        const where: Prisma.ProductWhereInput = {};

        if (category) {
            where.categoryId = category;
        }

        if (isActive !== undefined) {
            where.isActive = isActive;
        }

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } }
            ]
        }

        const total = await this.prisma.product.count({ where });

        const products = await this.prisma.product.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                category: true
            }
        })
        return {
            data: products.map((product) => this.formatProduct(product)),
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        }
    }

    async findOne(id: string): Promise<ProductResponseDto> {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { category: true }
        })
        if (!product) throw new NotFoundException('Product not found');

        return this.formatProduct(product);
    }

    async update(id: string, updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
        const existingProduct = await this.prisma.product.findUnique({
            where: { id }
        });

        if (!existingProduct) {
            throw new NotFoundException('Product not found');
        }

        if (updateProductDto && updateProductDto.sku !== existingProduct.sku) {
            const productWithSameSku = await this.prisma.product.findUnique({
                where: { sku: updateProductDto.sku }
            });

            if (productWithSameSku) {
                throw new ConflictException(`Product with SKU ${updateProductDto.sku} already exists.`);
            }
        }

        const updateData: any = { ...updateProductDto };
        if (updateProductDto && updateProductDto.price !== undefined) {
            updateData.price = new Prisma.Decimal(updateProductDto.price);
        }

        const updatedProduct = await this.prisma.product.update({
            where: { id },
            data: updateData,
            include: { category: true }
        });

        return this.formatProduct(updatedProduct);
    }

    async updateStock(id: string, quantity: number): Promise<ProductResponseDto> {
        const product = await this.prisma.product.findUnique({
            where: { id }
        })
        if (!product) throw new NotFoundException('Product not found');

        const newStock = product.stock + quantity;
        if (newStock < 0) throw new BadRequestException('Insufficient stock.');

        const updatedProduct = await this.prisma.product.update({
            where: { id },
            data: { stock: newStock },
            include: { category: true }
        });

        return this.formatProduct(updatedProduct);
    }

    async delete(id: string): Promise<{ message: string }> {

        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { orderItems: true, cartItems: true }
        })

        if (!product) throw new NotFoundException('Product not found');

        if (product.orderItems.length > 0) throw new BadRequestException('Cannot delete product in active orders.');

        await this.prisma.product.delete({
            where: { id }
        })

        return { message: 'Product deleted successfully.' }
    }
}

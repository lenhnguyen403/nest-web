import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { Roles } from '../../common/decorators/role.decorator.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { CategoryResponseDto } from './dto/category-response.dto.js';
import { QueryCategoryDto } from './dto/query-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Role } from '@prisma/client';

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
    constructor(private readonly categoryService: CategoryService) { }

    // Create a new category
    @Post()
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Create a new category'
    })
    @ApiBody({ type: CreateCategoryDto })
    @ApiResponse({ status: 201, description: 'Category created successfully' })
    @ApiResponse({ status: 400, description: 'Invalid input data' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    async create(@Body() createCategoryDto: CreateCategoryDto): Promise<CategoryResponseDto> {
        return await this.categoryService.create(createCategoryDto)
    }

    // Get all categories
    @Get()
    @ApiOperation({ summary: 'Get all categories' })
    @ApiResponse({
        status: 200,
        description: 'List of categories retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                dataL: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/CategoryResponseDto' }
                },
                meta: {
                    type: 'object',
                    properties: {
                        total: { type: 'number' },
                        page: { type: 'number' },
                        limit: { type: 'number' },
                        totalPages: { type: 'number' },
                    }
                }
            }
        }
    })
    async findAll(@Query() queryDto: QueryCategoryDto) {
        return await this.categoryService.findAll(queryDto)
    }

    // Get category by ID
    @Get(':id')
    @ApiOperation({ summary: 'Get category by ID' })
    @ApiResponse({
        status: 200,
        description: 'Category Details',
        type: CategoryResponseDto
    })
    @ApiResponse({
        status: 404,
        description: 'Category Not Found'
    })
    async findOne(@Param('id') id: string): Promise<CategoryResponseDto> {
        return await this.categoryService.findOne(id)
    }

    // Get category by slug
    @Get('slug/:slug')
    @ApiOperation({ summary: 'Get category by slug' })
    @ApiResponse({
        status: 200,
        description: 'Category details',
        type: CategoryResponseDto
    })
    @ApiResponse({ status: 404, description: 'Category not found' })
    async findBySlug(@Param('slug') slug: string): Promise<CategoryResponseDto> {
        return await this.categoryService.findBySlug(slug)
    }

    // Update category ( Admin only)
    @Patch(':id')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update category (Admin only)' })
    @ApiBody({
        type: UpdateCategoryDto
    })
    @ApiResponse({
        status: 200,
        description: 'Category updated successfully',
        type: CategoryResponseDto
    })
    @ApiResponse({
        status: 404,
        description: 'Category not found'
    })
    @ApiResponse({
        status: 409,
        description: 'Category slug already'
    })
    async update(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto): Promise<CategoryResponseDto> {
        return await this.categoryService.update(id, updateCategoryDto)
    }

    // Delete category (Admin only)
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RoleGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Delete category (Admin only)' })
    @ApiResponse({
        status: 400,
        description: 'Cannot delete category with products'
    })
    async remove(@Param('id') id: string): Promise<{ message: string }> {
        return await this.categoryService.remove(id)
    }
}

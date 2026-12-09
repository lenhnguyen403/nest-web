import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, ApiTooManyRequestsResponse, getSchemaPath } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { ModerateThrottle, RelaxedThrottle } from '../../common/decorators/custom-throttler.decorator.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { OrderApiResponseDto, OrderResponseDto, PaginatedOrderResponseDto } from './dto/order-response.dto.js';
import { Roles } from '../../common/decorators/role.decorator.js';
import { QueryOrderDto } from './dto/query-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { Role } from '@prisma/client';

@ApiTags('orders')
@ApiBearerAuth('JWT-auth')
@Controller('orders')
@UseGuards(JwtAuthGuard, RoleGuard)
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    // Create orders
    @Post()
    @ModerateThrottle()
    @ApiOperation({ summary: 'Create a new order' })
    @ApiBody({
        type: CreateOrderDto,
    })
    @ApiResponse({
        description: 'Order created successfully.',
        type: OrderApiResponseDto,
    })
    @ApiBadRequestResponse({
        description: 'Invalid data or insufficient stock',
    })
    @ApiNotFoundResponse({
        description: 'Cart not found or empty',
    })
    @ApiTooManyRequestsResponse({
        description: 'Too many requests - rate limit exceeded'
    })
    async create(@Body() createOrderDto: CreateOrderDto, @GetUser('id') id: string) {
        return await this.ordersService.create(id, createOrderDto)
    }

    // Get all orders
    @Get('admin/all')
    @Roles(Role.ADMIN)
    @RelaxedThrottle()
    @ApiOperation({ summary: '[ADMIN] Get all orders (paginated)' })
    @ApiQuery({ name: 'status', required: false, type: String })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiResponse({
        description: 'List of orders',
        schema: {
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: { $ref: getSchemaPath(OrderResponseDto) }
                },
                total: { type: 'number' },
                page: { type: 'number' },
                limit: { type: 'number' },
            }
        }
    })
    @ApiForbiddenResponse({
        description: 'Admin access required'
    })
    async findAllForAdmin(@Query() queryOrderDto: QueryOrderDto) {
        return await this.ordersService.findAllForAdmin(queryOrderDto)
    }

    // User Get own orders
    @Get()
    @RelaxedThrottle()
    @ApiOperation({ summary: 'Get all orders for current user (paginated)' })
    @ApiQuery({ name: 'status', required: false, type: String })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiResponse({
        description: 'List of user orders',
        type: PaginatedOrderResponseDto
    })
    async findAll(@Query() query: QueryOrderDto, @GetUser('id') id: string) {
        return await this.ordersService.findAll(id, query)
    }

    // ADMIN: Get order by ID
    @Get('admin/:id')
    @Roles(Role.ADMIN)
    @RelaxedThrottle()
    @ApiOperation({ summary: '[ADMIN]: Get order by id' })
    @ApiParam({
        name: 'id', description: 'Order ID'
    })
    @ApiOkResponse({
        description: 'Order details',
        type: OrderApiResponseDto
    })
    @ApiNotFoundResponse({
        description: 'Order not found'
    })
    @ApiForbiddenResponse({
        description: 'Admin access required'
    })
    async findOneAdmin(@Param('id') id: string) {
        return await this.ordersService.findOne(id)
    }

    //User: Get own order by id
    @Get(':id')
    @RelaxedThrottle()
    @ApiOperation({ summary: 'Get an order by ID for current user' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiOkResponse({ description: 'Order Details', type: OrderApiResponseDto })
    @ApiNotFoundResponse({ description: 'Order not found' })
    async findOne(@Param('id') id: string, @GetUser('id') userId: string) {
        return await this.ordersService.findOne(id, userId)
    }

    // ADMIN update order
    @Patch('admin/:id')
    @Roles(Role.ADMIN)
    @ModerateThrottle()
    @ApiOperation({ summary: '[ADMIN] Update any order' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiBody({ type: UpdateOrderDto })
    @ApiOkResponse({ description: 'Order update successfully', type: OrderApiResponseDto })
    @ApiNotFoundResponse({ description: 'Order not found' })
    @ApiForbiddenResponse({ description: 'Admin access required' })
    async updateAdmin(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
        return await this.ordersService.update(id, dto)
    }

    // User: update own order
    @Patch(':id')
    @ModerateThrottle()
    @ApiOperation({ summary: 'Update your own order' })
    @ApiParam({
        name: 'id',
        description: 'Order ID'
    })
    @ApiBody({ type: UpdateOrderDto })
    @ApiOkResponse({
        description: 'Order updated successfully'
    })
    @ApiNotFoundResponse({ description: 'Order not found' })
    async update(@Param('id') id: string, @Body() dto: UpdateOrderDto, @GetUser('id') userId: string) {
        return await this.ordersService.update(id, dto, userId)
    }

    //Admin : Cancel an order
    @Delete('admin/:id')
    @Roles(Role.ADMIN)
    @ModerateThrottle()
    @ApiOperation({ summary: 'ADMIN cancel order by ID' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiOkResponse({ description: 'Order cancelled', type: OrderApiResponseDto })
    @ApiNotFoundResponse({ description: 'Order not found' })
    async cancelAdmin(@Param('id') id: string) {
        return await this.ordersService.cancel(id)
    }

    // User cancel own order
    @Delete(':id')
    @ModerateThrottle()
    @ApiOperation({ summary: 'User cancel order by ID' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiOkResponse({ description: 'Order cancelled', type: OrderApiResponseDto })
    @ApiNotFoundResponse({ description: 'Order not found' })
    async cancel(@Param('id') id: string, @GetUser('id') userId: string) {
        return await this.ordersService.cancel(id, userId)
    }
}

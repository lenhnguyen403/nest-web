import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CreatePaymentIntentApiResponseDto, PaymentApiResponseDto } from './dto/payment-response.dto.js';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto.js';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class PaymentsController {
    constructor(private readonly paymentService: PaymentsService) { }

    @Post('create-intent')
    @ApiOperation({
        summary: 'Create payment intent',
        description: 'Create a payment intent for an order'
    })
    @ApiCreatedResponse({
        description: 'Payment intent created successfully',
        type: CreatePaymentIntentApiResponseDto
    })
    @ApiBadRequestResponse({
        description: 'Invalid data or order not found'
    })
    async createPaymentIntent(@Body() dto: CreatePaymentIntentDto, @GetUser('id') userId: string) {
        return await this.paymentService.createPaymentIntent(userId, dto)
    }


    @Post('confirm')
    @ApiOperation({ summary: 'Confirm payment', description: 'Confirm a payment intent for an order' })
    @ApiResponse({
        status: 200,
        description: 'Payment confirmed successfully',
        type: PaymentApiResponseDto
    })
    @ApiBadRequestResponse({
        description: 'Payment not found or already completed'
    })
    async confirmPayment(@Body() dto: ConfirmPaymentDto, @GetUser('id') userId: string) {
        return await this.paymentService.confirmPayment(userId, dto)
    }


    @Get()
    @ApiOperation({ summary: 'Get all payments', description: 'Get all payments for the current user' })
    @ApiOkResponse({
        description: 'Payment retrieved successfully',
        type: PaymentApiResponseDto
    })
    async findAll(@GetUser('id') userId: string) {
        return await this.paymentService.findAll(userId)
    }

    @Get(':id')
    @ApiParam({
        name: 'id',
        description: 'Payment ID',
        example: '154sd4848ds5d-4654-4sdd8s7d-sd4656'
    })
    @ApiOperation({
        summary: 'Get payment by ID',
        description: 'Get a specific payment by its ID'
    })
    @ApiOkResponse({
        description: 'Payment retrieved successfully',
        type: PaymentApiResponseDto
    })
    @ApiNotFoundResponse({ description: 'Payment not found' })
    async findOne(@Param('id') id: string, @GetUser('id') userId: string) {
        return await this.paymentService.findOne(id, userId)
    }


    @Get('order/:orderId')
    @ApiParam({
        name: 'orderId',
        description: 'Order ID',
        example: 'order-123'
    })
    @ApiOperation({
        summary: 'Get payment by order ID',
        description: 'Get payment information for a specific order'
    })
    @ApiOkResponse({
        description: 'Payment retrieved successfully',
        type: PaymentApiResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Payment not found'
    })
    async findByOrder(@Param('orderId') orderId: string, @GetUser('id') userId: string) {
        return await this.paymentService.findByOrder(orderId, userId)
    }
}

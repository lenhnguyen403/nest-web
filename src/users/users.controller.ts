import { Body, Controller, Delete, Get, Post, Put } from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UsersService) { }
    
    @Get()
    getAllUsers(): any {

    }

    @Get(':id')
    detailUser(): any {

    }

    @Post()
    createUser(@Body() payload: Request): any {
        return []
    }
    // @Put()
    // @Delete()
}

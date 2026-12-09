import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "../decorators/role.decorator.js";
import { Role } from "@prisma/client";

@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requireRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass
        ])

        if (!requireRoles) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest()
        return requireRoles.some((role) => user.role === role)
    }
}
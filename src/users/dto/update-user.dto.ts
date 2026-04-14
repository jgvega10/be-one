// ─────────────────────────────────────────────────────────────────────────────
// ACTIVITY 3-B  ·  Create UpdateUserDto
// ─────────────────────────────────────────────────────────────────────────────
// Same as CreateUserDto but every field is optional (PATCH semantics).
// ─────────────────────────────────────────────────────────────────────────────

// TODO: your code here
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";

import { UserRole } from './create-user.dto';

export class UpdateUserDto{

    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @IsOptional()
    name?:string;

    @IsEmail()
    @IsOptional()
    email?:string;

    @IsInt()
    @Min(1)
    @Max(120)
    @IsOptional()
    age?: number;

    @IsOptional()
    @IsEnum(UserRole)
    role?:UserRole;
}
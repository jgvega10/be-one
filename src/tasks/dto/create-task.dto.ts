// ─────────────────────────────────────────────────────────────────────────────
// ACTIVITY 2-A  ·  Add validators to this DTO
// ─────────────────────────────────────────────────────────────────────────────
// Requirements:
//   - title    → required string, between 3 and 100 characters
//   - description → optional string, max 300 characters
//   - status   → optional; if provided must be one of: 'pending' | 'in-progress' | 'done'
//               hint: look up @IsEnum() from class-validator
//
// Import what you need from 'class-validator' and add the decorators below.
// ─────────────────────────────────────────────────────────────────────────────

import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in-progress',
  DONE = 'done',
}

export class CreateTaskDto {
  // TODO: add validator decorators
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  // TODO: add validator decorators
  @IsString()
  @MaxLength(300)
  @IsOptional()
  description?: string;

  // TODO: add validator decorators
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}

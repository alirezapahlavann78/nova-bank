import { z } from 'zod';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

export const createBudgetAllocationSchema = z.object({
  sourceAccountId: z.string().uuid(),
  amount: z.coerce.number().int().positive(),
  direction: z.enum(['ALLOCATE', 'WITHDRAW']).default('ALLOCATE'),
  description: z.string().max(200).optional(),
});

export class CreateBudgetAllocationDto {
  @IsString() sourceAccountId!: string;
  @IsInt() amount!: number;
  @IsEnum(['ALLOCATE', 'WITHDRAW']) direction?: string;
  @IsString() @IsOptional() description?: string;
}

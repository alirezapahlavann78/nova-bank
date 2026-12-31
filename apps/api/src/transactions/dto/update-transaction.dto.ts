import { z } from 'zod';
import { IsString, IsEnum, IsOptional, IsInt, Min, Max } from 'class-validator';

export const updateTransactionSchema = z.object({
  amount: z.coerce.number().int().positive().max(2147483647).optional(),
  description: z.string().max(500).optional(),
  transactionDate: z.string().datetime().optional(),
});

export class UpdateTransactionDto {
  @IsInt() @Min(1) @Max(2147483647) @IsOptional() amount?: number;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() transactionDate?: string;
}
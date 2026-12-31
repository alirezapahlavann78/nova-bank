import { Injectable, Logger, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { BudgetsService } from '../budgets/budgets.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);
  constructor(private readonly prisma: PrismaService, private readonly notificationsService: NotificationsService, private readonly budgetsService: BudgetsService) {}

  async findAll(userId: string, query: any) {
    const where: any = { userId };
    if (query.accountId) where.accountId = query.accountId;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.type) where.type = query.type;
    if (query.fromDate || query.toDate) {
      where.transactionDate = {};
      if (query.fromDate) where.transactionDate.gte = new Date(query.fromDate);
      if (query.toDate) where.transactionDate.lte = new Date(query.toDate);
    }

    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 20;

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: { account: { select: { id: true, name: true, type: true, currency: true } }, category: { select: { id: true, name: true, nameEn: true, type: true, icon: true } } },
        orderBy: { transactionDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string, userId: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { account: { select: { id: true, name: true, type: true, currency: true } }, category: { select: { id: true, name: true, nameEn: true, type: true, icon: true } } },
    });
    if (!transaction) throw new NotFoundException('Transaction not found');
    return transaction;
  }

  // PostgreSQL Int is signed 32-bit. No unit conversion or historical rebuild.
  private amount(value: number) {
    if (!Number.isInteger(value) || value <= 0 || value > 2147483647) {
      throw new BadRequestException('Amount must be a positive 32-bit integer');
    }
    return value;
  }

  private date(value: string) {
    if (typeof value !== 'string' || !value.trim()) throw new BadRequestException('Invalid transaction date');
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) throw new BadRequestException('Invalid transaction date');
    return date;
  }

  private effect(type: string, amount: number) {
    this.amount(amount);
    if (type !== 'INCOME' && type !== 'EXPENSE') {
      throw new ForbiddenException('Only manual income and expense transactions are supported');
    }
    return type === 'INCOME' ? amount : -amount;
  }

  // Repeat the entire read/modify/write unit on PostgreSQL serialization conflicts.
  // Never retry post-commit notifications or arbitrary errors.
  private async atomic<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.prisma.$transaction(operation, { isolationLevel: 'Serializable' });
      } catch (error) {
        if (attempt >= 3 || (error as { code?: string })?.code !== 'P2034') throw error;
      }
    }
  }

  private async ownedResources(tx: Prisma.TransactionClient, userId: string, accountId: string, categoryId: string) {
    const account = await tx.account.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new NotFoundException('Account not found');
    // Existing category-list contract exposes owned categories only. Do not add a
    // new global-category permission here. System categories are not manual edits.
    const category = await tx.category.findFirst({ where: { id: categoryId, userId, isSystem: false } });
    if (!category) throw new NotFoundException('Category not found');
    return account;
  }

  private async changeBalance(tx: Prisma.TransactionClient, account: { id: string; balance: number }, userId: string, delta: number) {
    const next = account.balance + delta;
    if (!Number.isInteger(next) || next < -2147483648 || next > 2147483647) {
      throw new BadRequestException('Account balance exceeds the supported integer range');
    }
    if (delta === 0) return;
    // Predicate is defense in depth; Serializable protects the preceding reads.
    const result = await tx.account.updateMany({
      where: { id: account.id, userId, balance: account.balance },
      data: { balance: { increment: delta } },
    });
    if (result.count !== 1) throw new BadRequestException('Account changed; retry the operation');
  }

  async create(userId: string, dto: CreateTransactionDto) {
    const delta = this.effect(dto.type, dto.amount);
    const transactionDate = this.date(dto.transactionDate);
    const transaction = await this.atomic(async (tx) => {
      const account = await this.ownedResources(tx, userId, dto.accountId, dto.categoryId);
      if (!account.isActive) throw new ForbiddenException('Cannot create transaction for inactive account');
      const created = await tx.transaction.create({
        data: { userId, accountId: dto.accountId, categoryId: dto.categoryId, type: dto.type as 'INCOME' | 'EXPENSE', amount: dto.amount, description: dto.description, transactionDate },
        include: { account: { select: { id: true, name: true, type: true, currency: true } }, category: { select: { id: true, name: true, nameEn: true, type: true, icon: true } } },
      });
      await this.changeBalance(tx, account, userId, delta);
      return created;
    });

    // Commit is the success boundary. Notification failures must not make clients
    // retry a committed financial write. This is NOT request idempotency.
    try {
      if (dto.type === 'EXPENSE') {
        await this.budgetsService.checkBudgetAlerts(userId, transactionDate, dto.amount);
      }
    } catch {
      this.logger.warn('Post-commit budget alert failed');
    }
    try {
      const preferences = await this.notificationsService.getPreferences(userId);
      if (preferences.transactionAlerts) {
        await this.notificationsService.createNotification(
          userId, 'TRANSACTION_CREATED', 'تراکنش جدید',
          `تراکنش ${dto.type === 'INCOME' ? 'درآمد' : 'هزینه'} به مبلغ ${dto.amount} ایجاد شد.`,
          { transactionId: transaction.id },
        );
      }
    } catch {
      this.logger.warn('Post-commit transaction notification failed');
    }
    return transaction;
  }

  async update(id: string, userId: string, dto: UpdateTransactionDto) {
    // Account/type/category changes are not part of UpdateTransactionDto.
    if (Object.keys(dto).some((key) => !['amount', 'description', 'transactionDate'].includes(key))) {
      throw new BadRequestException('Unsupported transaction update');
    }
    if (dto.amount !== undefined) this.amount(dto.amount);
    const date = dto.transactionDate !== undefined ? this.date(dto.transactionDate) : undefined;
    return this.atomic(async (tx) => {
      const existing = await tx.transaction.findFirst({ where: { id, userId } });
      if (!existing) throw new NotFoundException('Transaction not found');
      const oldEffect = this.effect(existing.type, existing.amount);
      const account = await this.ownedResources(tx, userId, existing.accountId, existing.categoryId);
      const newEffect = this.effect(existing.type, dto.amount ?? existing.amount);
      await this.changeBalance(tx, account, userId, newEffect - oldEffect);
      return tx.transaction.update({
        where: { id, userId },
        data: {
          ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(date !== undefined ? { transactionDate: date } : {}),
        },
        include: { account: { select: { id: true, name: true, type: true, currency: true } }, category: { select: { id: true, name: true, nameEn: true, type: true, icon: true } } },
      });
    });
  }

  async remove(id: string, userId: string) {
    return this.atomic(async (tx) => {
      const existing = await tx.transaction.findFirst({ where: { id, userId } });
      if (!existing) throw new NotFoundException('Transaction not found');
      const delta = -this.effect(existing.type, existing.amount);
      const account = await this.ownedResources(tx, userId, existing.accountId, existing.categoryId);
      await this.changeBalance(tx, account, userId, delta);
      await tx.transaction.delete({ where: { id, userId } });
      return { success: true };
    });
  }
}

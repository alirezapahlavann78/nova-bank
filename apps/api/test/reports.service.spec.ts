import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from '../src/reports/reports.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('ReportsService', () => {
  let service: ReportsService;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    prisma = {
      transaction: {
        aggregate: jest.fn(),
        count: jest.fn(),
        findMany: jest.fn(),
      },
      account: {
        findMany: jest.fn(),
      },
      budget: {
        findMany: jest.fn(),
      },
      goal: {
        findMany: jest.fn(),
      },
      category: {
        findMany: jest.fn(),
      },
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [ReportsService, PrismaService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getSummary rejects retired unsafe contract', async () => {
    await expect(service.getSummary('1')).rejects.toMatchObject({ status: 410 });
  });
});

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';
import { appendFile, mkdir } from 'fs/promises';
import { dirname, join } from 'path';

@Injectable()
export class PrismaService
  extends PrismaClient<Prisma.PrismaClientOptions, 'query'>
  implements OnModuleInit, OnModuleDestroy
{
  private readonly prismaQueryLogPath = join(
    process.cwd(),
    'logs',
    'prisma-query.log',
  );

  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'warn' },
        { emit: 'stdout', level: 'error' },
      ],
    });

    this.$on('query', async (event) => {
      const logLine = JSON.stringify({
        timestamp: new Date().toISOString(),
        query: event.query,
        params: event.params,
        duration: event.duration,
        target: event.target,
      });

      try {
        await mkdir(dirname(this.prismaQueryLogPath), { recursive: true });
        await appendFile(this.prismaQueryLogPath, `${logLine}\n`, 'utf8');
      } catch {
        // Intentionally ignore logging errors so they never affect the app.
      }
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}

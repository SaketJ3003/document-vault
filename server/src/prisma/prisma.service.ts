import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { config } from '../config.js';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaPg({
        connectionString: config.databaseUrl,
        // Fail after 10 seconds instead of waiting forever if the database is unreachable.
        connectionTimeoutMillis: 10_000,
      }),
      // When many requests arrive together, let them wait their turn for a connection.
      transactionOptions: { maxWait: 10_000, timeout: 10_000 },
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

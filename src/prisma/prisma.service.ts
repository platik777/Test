import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    // PrismaPg currently does not honor `sslaccept=accept_invalid_certs`,
    // so we normalize to a mode that allows self-signed certs.
    const normalizedConnectionString = connectionString
      .replace('sslmode=require', 'sslmode=no-verify')
      .replace('&sslaccept=accept_invalid_certs', '');

    const pool = new Pool({
      connectionString: normalizedConnectionString,
      ssl: {
        rejectUnauthorized: false,
      },
    });
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

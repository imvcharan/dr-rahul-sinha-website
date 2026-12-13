import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import {
  createPool,
  type Pool,
  type ResultSetHeader,
  type RowDataPacket,
} from 'mysql2/promise';
import type { ExecuteValues } from 'mysql2';

@Injectable()
export class MySqlService {
  private readonly pool: Pool | null;

  constructor() {
    const host = process.env.MYSQL_HOST;
    const database = process.env.MYSQL_DATABASE;
    const user = process.env.MYSQL_USER;
    const password = process.env.MYSQL_PASSWORD;

    this.pool =
      host && database && user && password
        ? createPool({
            host,
            port: Number(process.env.MYSQL_PORT ?? 3306),
            database,
            user,
            password,
            ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
          })
        : null;
  }

  getPool(): Pool {
    if (!this.pool) {
      throw new ServiceUnavailableException('Database service is not configured.');
    }
    return this.pool;
  }

  async query<T extends RowDataPacket[]>(sql: string, params: unknown[] = []) {
    const [rows] = await this.getPool().execute<T>(sql, params as ExecuteValues[]);
    return rows;
  }

  async execute(sql: string, params: unknown[] = []) {
    const [result] = await this.getPool().execute<ResultSetHeader>(
      sql,
      params as ExecuteValues[],
    );
    return result;
  }
}

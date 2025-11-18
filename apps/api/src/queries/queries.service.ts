import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateQueryDto } from './dto/create-query.dto';
import { UpdateQueryDto } from './dto/update-query.dto';
import { ExecuteQueryDto } from './dto/execute-query.dto';
import { Pool } from 'pg';
import * as mysql from 'mysql2/promise';

@Injectable()
export class QueriesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, organizationId: string, createQueryDto: CreateQueryDto) {
    return this.prisma.query.create({
      data: {
        ...createQueryDto,
        organizationId,
        createdById: userId,
      },
      include: {
        dataSource: true,
      },
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.query.findMany({
      where: { organizationId },
      include: {
        dataSource: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, organizationId: string) {
    const query = await this.prisma.query.findFirst({
      where: { id, organizationId },
      include: {
        dataSource: true,
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!query) {
      throw new NotFoundException('Query not found');
    }

    return query;
  }

  async update(id: string, organizationId: string, updateQueryDto: UpdateQueryDto) {
    await this.findOne(id, organizationId);

    return this.prisma.query.update({
      where: { id },
      data: updateQueryDto,
      include: {
        dataSource: true,
      },
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);

    return this.prisma.query.delete({
      where: { id },
    });
  }

  async execute(id: string, organizationId: string, executeQueryDto?: ExecuteQueryDto) {
    const query = await this.findOne(id, organizationId);

    // Check cache first
    const cached = await this.getCachedResult(id);
    if (cached) {
      return {
        data: cached.resultData,
        cached: true,
        executedAt: cached.createdAt,
      };
    }

    // Execute query
    const result = await this.executeQuery(query.dataSource, query.sqlQuery, executeQueryDto?.parameters);

    // Cache result
    if (query.cacheDuration > 0) {
      await this.cacheResult(id, result, query.cacheDuration);
    }

    return {
      data: result,
      cached: false,
      executedAt: new Date(),
    };
  }

  private async getCachedResult(queryId: string) {
    return this.prisma.queryCache.findFirst({
      where: {
        queryId,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async cacheResult(queryId: string, data: any, cacheDuration: number) {
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + cacheDuration);

    return this.prisma.queryCache.create({
      data: {
        queryId,
        resultData: data,
        expiresAt,
      },
    });
  }

  private async executeQuery(dataSource: any, sqlQuery: string, parameters?: any): Promise<any> {
    switch (dataSource.type) {
      case 'postgresql':
        return this.executePostgresQuery(dataSource.connectionConfig, sqlQuery, parameters);
      case 'mysql':
        return this.executeMySQLQuery(dataSource.connectionConfig, sqlQuery, parameters);
      default:
        throw new BadRequestException('Unsupported data source type');
    }
  }

  private async executePostgresQuery(config: any, sqlQuery: string, parameters?: any): Promise<any> {
    const pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
    });

    try {
      const client = await pool.connect();
      const result = await client.query(sqlQuery, parameters ? Object.values(parameters) : undefined);
      client.release();
      await pool.end();
      return result.rows;
    } catch (error) {
      await pool.end();
      throw new BadRequestException(`Query execution failed: ${error.message}`);
    }
  }

  private async executeMySQLQuery(config: any, sqlQuery: string, parameters?: any): Promise<any> {
    const connection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
    });

    try {
      const [rows] = await connection.query(sqlQuery, parameters ? Object.values(parameters) : undefined);
      await connection.end();
      return rows;
    } catch (error) {
      await connection.end();
      throw new BadRequestException(`Query execution failed: ${error.message}`);
    }
  }
}

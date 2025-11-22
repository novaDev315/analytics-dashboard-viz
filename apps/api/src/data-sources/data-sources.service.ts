import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateDataSourceDto } from './dto/create-data-source.dto';
import { UpdateDataSourceDto } from './dto/update-data-source.dto';
import { Pool } from 'pg';
import * as mysql from 'mysql2/promise';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DataSourcesService {
  constructor(private prisma: PrismaService) {}

  async create(organizationId: string, createDataSourceDto: CreateDataSourceDto) {
    return this.prisma.dataSource.create({
      data: {
        ...createDataSourceDto,
        organizationId,
      },
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.dataSource.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, organizationId: string) {
    const dataSource = await this.prisma.dataSource.findFirst({
      where: { id, organizationId },
    });

    if (!dataSource) {
      throw new NotFoundException('Data source not found');
    }

    return dataSource;
  }

  async update(id: string, organizationId: string, updateDataSourceDto: UpdateDataSourceDto) {
    await this.findOne(id, organizationId); // Check if exists

    return this.prisma.dataSource.update({
      where: { id },
      data: updateDataSourceDto,
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId); // Check if exists

    return this.prisma.dataSource.delete({
      where: { id },
    });
  }

  async testConnection(id: string, organizationId: string): Promise<{ success: boolean; message: string }> {
    const dataSource = await this.findOne(id, organizationId);

    try {
      switch (dataSource.type) {
        case 'postgresql':
          return await this.testPostgresConnection(dataSource.connectionConfig);
        case 'mysql':
          return await this.testMySQLConnection(dataSource.connectionConfig);
        default:
          return { success: false, message: 'Unsupported data source type' };
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  private async testPostgresConnection(config: any): Promise<{ success: boolean; message: string }> {
    const pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
    });

    try {
      const client = await pool.connect();
      await client.query('SELECT 1');
      client.release();
      await pool.end();
      return { success: true, message: 'Connection successful' };
    } catch (error) {
      await pool.end();
      throw error;
    }
  }

  private async testMySQLConnection(config: any): Promise<{ success: boolean; message: string }> {
    const connection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
    });

    try {
      await connection.query('SELECT 1');
      await connection.end();
      return { success: true, message: 'Connection successful' };
    } catch (error) {
      await connection.end();
      throw error;
    }
  }

  async createFromCSV(organizationId: string, file: Express.Multer.File, name: string) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!file.originalname.endsWith('.csv')) {
      throw new BadRequestException('File must be a CSV');
    }

    // Save file to disk
    const uploadDir = path.join(process.cwd(), 'uploads', 'csv');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(uploadDir, filename);
    fs.writeFileSync(filepath, file.buffer);

    // Create data source record
    return this.prisma.dataSource.create({
      data: {
        name: name || file.originalname.replace('.csv', ''),
        type: 'csv',
        connectionConfig: {
          filepath,
          filename: file.originalname,
          size: file.size,
        },
        status: 'active',
        organizationId,
      },
    });
  }
}

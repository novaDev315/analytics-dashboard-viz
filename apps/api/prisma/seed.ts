import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo organization
  const org = await prisma.organization.upsert({
    where: { slug: 'demo-org' },
    update: {},
    create: {
      name: 'Demo Organization',
      slug: 'demo-org',
      planType: 'professional',
      settings: {
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
      },
    },
  });

  console.log('✅ Created organization:', org.name);

  // Create demo user
  const hashedPassword = await bcrypt.hash('Demo123!', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@analytics.com' },
    update: {},
    create: {
      email: 'demo@analytics.com',
      passwordHash: hashedPassword,
      firstName: 'Demo',
      lastName: 'User',
      role: 'admin',
      organizationId: org.id,
    },
  });

  console.log('✅ Created user:', user.email);

  // Create demo data source
  const dataSource = await prisma.dataSource.create({
    data: {
      name: 'Demo Database',
      type: 'postgresql',
      status: 'active',
      organizationId: org.id,
      connectionConfig: {
        host: 'localhost',
        port: 5432,
        database: 'demo_db',
        // Note: In production, encrypt these values
      },
    },
  });

  console.log('✅ Created data source:', dataSource.name);

  // Create demo query
  const query = await prisma.query.create({
    data: {
      name: 'Sales Overview',
      description: 'Total sales by month',
      sqlQuery: 'SELECT date_trunc(\'month\', created_at) as month, SUM(amount) as total FROM sales GROUP BY month ORDER BY month DESC',
      organizationId: org.id,
      dataSourceId: dataSource.id,
      createdById: user.id,
      cacheDuration: 300,
    },
  });

  console.log('✅ Created query:', query.name);

  // Create demo dashboard
  const dashboard = await prisma.dashboard.create({
    data: {
      name: 'Sales Dashboard',
      description: 'Overview of sales metrics',
      isPublic: false,
      organizationId: org.id,
      createdById: user.id,
      layout: {
        cols: 12,
        rowHeight: 100,
      },
      theme: {
        primaryColor: '#3b82f6',
        backgroundColor: '#ffffff',
      },
    },
  });

  console.log('✅ Created dashboard:', dashboard.name);

  // Create demo widgets
  await prisma.widget.create({
    data: {
      widgetType: 'line',
      dashboardId: dashboard.id,
      queryId: query.id,
      config: {
        title: 'Monthly Sales Trend',
        xAxis: 'month',
        yAxis: 'total',
        color: '#3b82f6',
      },
      position: {
        x: 0,
        y: 0,
        w: 6,
        h: 4,
      },
    },
  });

  console.log('✅ Created widgets');

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

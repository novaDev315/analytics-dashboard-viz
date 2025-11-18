# Analytics Dashboard & Data Visualization Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red)](https://nestjs.com/)

A modern, embeddable analytics and data visualization platform that enables businesses to create interactive dashboards, generate insights from data, and share reports with stakeholders.

## 🌟 Features

### Core Features
- ✅ **Multiple Data Sources**: Connect to SQL databases (PostgreSQL, MySQL), NoSQL, APIs, CSV files
- ✅ **Drag-and-Drop Dashboard Builder**: Create stunning dashboards without code
- ✅ **Rich Visualization Library**: 10+ chart types (line, bar, pie, scatter, heatmap, etc.)
- ✅ **SQL Query Builder**: Visual and SQL editor with syntax highlighting
- ✅ **Real-time Collaboration**: Multi-user editing, comments, and sharing
- ✅ **Scheduled Reports**: Automated report delivery via email/Slack
- ✅ **Embeddable Dashboards**: White-label widgets for your applications
- ✅ **Data Transformation**: Built-in caching and query optimization

### Technical Highlights
- 🚀 **High Performance**: Dashboard load time <2s, query execution <5s
- 🔒 **Secure**: JWT authentication, row-level security, encrypted connections
- 📊 **Scalable**: Microservices architecture with Redis caching
- 🎨 **Modern UI**: Built with Next.js 14, Tailwind CSS, and Shadcn/ui
- 🐳 **Docker Ready**: Full containerization for easy deployment

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Development](#-development)
- [Architecture](#-architecture)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/novaDev315/analytics-dashboard-viz.git
cd analytics-dashboard-viz

# Start all services with Docker
make docker-up

# Run database migrations
make migrate

# Seed database with sample data
make seed
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **API Documentation**: http://localhost:3001/api/docs
- **pgAdmin**: http://localhost:5050 (admin@analytics.com / admin)

### Manual Setup

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# Update DATABASE_URL in apps/api/.env
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/analytics_dev?schema=public"

# Run database migrations
cd apps/api
pnpm prisma migrate dev
pnpm prisma generate

# Seed database (optional)
pnpm run db:seed

# Start development servers
cd ../..
pnpm run dev
```

## 📦 Prerequisites

- **Node.js**: 20.x or higher
- **pnpm**: 8.x or higher
- **PostgreSQL**: 15.x or higher
- **Redis**: 7.x or higher (optional, for caching)
- **Docker**: 24.x or higher (optional, for containerization)

## 💾 Installation

### 1. Install pnpm (if not already installed)

```bash
npm install -g pnpm@8.15.0
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

**Backend (apps/api/.env)**:
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/analytics_dev?schema=public
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRATION=7d
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:3000
```

**Frontend (apps/web/.env)**:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 4. Database Setup

```bash
# Generate Prisma Client
cd apps/api
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev

# Seed database with demo data
pnpm run db:seed
```

## 🛠 Development

### Available Scripts

```bash
# Start all services in development mode
pnpm run dev

# Start individual services
pnpm run dev:web    # Frontend only
pnpm run dev:api    # Backend only

# Build for production
pnpm run build

# Run tests
pnpm run test

# Run linter
pnpm run lint

# Type checking
pnpm run type-check

# Database operations
pnpm run db:migrate  # Run migrations
pnpm run db:studio   # Open Prisma Studio
pnpm run db:seed     # Seed database
```

### Using Makefile

```bash
make help           # Show all available commands
make install        # Install dependencies
make dev            # Start development servers
make docker-up      # Start Docker containers
make migrate        # Run database migrations
make seed           # Seed database
make db-studio      # Open Prisma Studio
```

## 🏗 Architecture

### Monorepo Structure

```
analytics-dashboard-viz/
├── apps/
│   ├── web/              # Next.js frontend application
│   │   ├── src/
│   │   │   ├── app/      # App router pages
│   │   │   ├── components/ # React components
│   │   │   ├── lib/      # Utilities
│   │   │   └── store/    # State management (Zustand)
│   │   └── public/       # Static assets
│   │
│   └── api/              # NestJS backend API
│       ├── src/
│       │   ├── auth/     # Authentication module
│       │   ├── users/    # User management
│       │   ├── data-sources/ # Data source connectors
│       │   ├── queries/  # Query execution engine
│       │   ├── dashboards/ # Dashboard management
│       │   ├── widgets/  # Widget management
│       │   ├── reports/  # Scheduled reports
│       │   └── common/   # Shared utilities
│       └── prisma/       # Database schema and migrations
│
├── packages/
│   ├── shared/           # Shared types and utilities
│   │   ├── types/        # TypeScript types
│   │   ├── utils/        # Utility functions
│   │   └── constants/    # Constants
│   │
│   └── ui/               # Shared UI components (future)
│
└── docs/                 # Documentation
```

### Tech Stack

**Frontend**:
- Next.js 14 (App Router)
- TypeScript 5.3
- Tailwind CSS
- Shadcn/ui + Radix UI
- Zustand (State Management)
- TanStack Query
- Apache ECharts + Recharts
- Monaco Editor (SQL)

**Backend**:
- NestJS 10
- TypeScript 5.3
- Prisma ORM
- PostgreSQL 15
- Redis 7
- JWT Authentication
- Swagger/OpenAPI

**DevOps**:
- Docker & Docker Compose
- pnpm Workspaces
- GitHub Actions (CI/CD)
- ESLint + Prettier

## 📚 API Documentation

### Interactive API Documentation

Visit http://localhost:3001/api/docs when running the development server to access the interactive Swagger UI.

### Key Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

#### Data Sources
- `GET /api/data-sources` - List all data sources
- `POST /api/data-sources` - Create data source
- `GET /api/data-sources/:id` - Get data source details
- `POST /api/data-sources/:id/test` - Test connection

#### Queries
- `GET /api/queries` - List all queries
- `POST /api/queries` - Create query
- `POST /api/queries/:id/execute` - Execute query

#### Dashboards
- `GET /api/dashboards` - List all dashboards
- `POST /api/dashboards` - Create dashboard
- `GET /api/dashboards/:id` - Get dashboard details
- `POST /api/dashboards/:id/share` - Generate share token

#### Widgets
- `GET /api/widgets` - List widgets
- `POST /api/widgets` - Create widget
- `PATCH /api/widgets/:id` - Update widget

#### Reports
- `GET /api/reports` - List scheduled reports
- `POST /api/reports` - Create scheduled report
- `POST /api/reports/:id/toggle` - Toggle report status

## 🚢 Deployment

### Docker Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d

# Run production migrations
docker-compose -f docker-compose.prod.yml exec api pnpm prisma migrate deploy
```

### Environment Variables for Production

**Critical variables to set**:
- `JWT_SECRET` - Strong random secret
- `DATABASE_URL` - Production database URL
- `REDIS_HOST` - Redis host
- `FRONTEND_URL` - Production frontend URL

### Deployment Platforms

**Recommended platforms**:
- **Frontend**: Vercel, Netlify
- **Backend**: AWS ECS, Google Cloud Run, Railway
- **Database**: AWS RDS, Supabase, Neon
- **Redis**: AWS ElastiCache, Upstash

## 📊 Database Schema

The platform uses PostgreSQL with Prisma ORM. Key tables include:

- **organizations** - Multi-tenant organizations
- **users** - User accounts with role-based access
- **data_sources** - Database connections and API integrations
- **queries** - SQL queries with caching
- **dashboards** - Dashboard configurations
- **widgets** - Chart widgets and visualizations
- **scheduled_reports** - Automated report scheduling
- **activities** - Audit logging

View the complete schema at `apps/api/prisma/schema.prisma`.

## 🧪 Testing

```bash
# Run all tests
pnpm run test

# Run tests in watch mode
pnpm run test:watch

# Run tests with coverage
pnpm run test:cov

# E2E tests
pnpm run test:e2e
```

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- We use ESLint and Prettier for code formatting
- Run `pnpm run lint` before committing
- Follow the existing code style and conventions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Product Lead** - Strategy and roadmap
- **Tech Lead** - Architecture and implementation
- **Frontend Developer** - UI/UX and dashboard builder
- **Backend Developer** - API and data connectors
- **Designer** - Visual design and data visualization

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- API powered by [NestJS](https://nestjs.com/)
- UI components from [Shadcn/ui](https://ui.shadcn.com/)
- Charts by [Apache ECharts](https://echarts.apache.org/)
- Database ORM by [Prisma](https://www.prisma.io/)

## 📞 Support

- **Documentation**: [docs/](./docs)
- **Issues**: [GitHub Issues](https://github.com/novaDev315/analytics-dashboard-viz/issues)
- **Email**: support@analytics-platform.com

## 🗺 Roadmap

See [docs/PRD.md](./docs/PRD.md) for the complete product roadmap.

### Upcoming Features (Q1 2026)
- [ ] NoSQL database support
- [ ] AI-powered insights
- [ ] Natural language queries
- [ ] Mobile apps (iOS/Android)
- [ ] Advanced analytics (cohort, funnel, retention)

---

**Built with ❤️ by the Analytics Dashboard Team**

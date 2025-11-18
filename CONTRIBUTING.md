# Contributing to Analytics Dashboard Platform

Thank you for your interest in contributing to the Analytics Dashboard Platform! We appreciate your help in making this project better.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)

## Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

### Our Standards

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- pnpm 8.x or higher
- PostgreSQL 15.x or higher
- Git

### Setup Development Environment

1. **Fork the repository** on GitHub

2. **Clone your fork**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/analytics-dashboard-viz.git
   cd analytics-dashboard-viz
   ```

3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/novaDev315/analytics-dashboard-viz.git
   ```

4. **Install dependencies**:
   ```bash
   pnpm install
   ```

5. **Set up environment**:
   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

6. **Run database migrations**:
   ```bash
   cd apps/api
   pnpm prisma migrate dev
   pnpm run db:seed
   ```

7. **Start development servers**:
   ```bash
   pnpm run dev
   ```

## Development Process

### Branching Strategy

We use a simplified Git Flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Creating a Feature Branch

```bash
# Update your local repository
git checkout develop
git pull upstream develop

# Create a feature branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. Make your changes in your feature branch
2. Write or update tests as needed
3. Update documentation as needed
4. Ensure your code follows our coding standards
5. Test your changes locally

### Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:
```bash
feat(dashboards): add export to PDF functionality
fix(queries): resolve caching issue with parameterized queries
docs(readme): update installation instructions
```

## Pull Request Process

### Before Submitting

1. **Update your branch** with the latest changes:
   ```bash
   git fetch upstream
   git rebase upstream/develop
   ```

2. **Run tests**:
   ```bash
   pnpm run test
   ```

3. **Run linter**:
   ```bash
   pnpm run lint
   ```

4. **Type check**:
   ```bash
   pnpm run type-check
   ```

### Submitting a Pull Request

1. Push your changes to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

2. Go to the repository on GitHub and create a Pull Request

3. Fill out the PR template with:
   - Clear description of changes
   - Related issue numbers
   - Screenshots (if UI changes)
   - Testing instructions

4. Ensure all CI checks pass

5. Request review from maintainers

### PR Review Process

- At least one maintainer approval is required
- All CI checks must pass
- No merge conflicts
- Code follows our standards
- Tests are included and passing

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Prefer interfaces over types for object shapes
- Use explicit return types for functions
- Avoid `any` type - use `unknown` if needed

### React/Next.js

- Use functional components with hooks
- Prefer named exports over default exports
- Keep components small and focused
- Use proper prop typing

### NestJS

- Follow NestJS module pattern
- Use dependency injection
- Implement proper error handling
- Use DTOs for validation

### Code Formatting

We use Prettier and ESLint:

```bash
# Format code
pnpm run format

# Lint code
pnpm run lint

# Fix linting issues
pnpm run lint:fix
```

### File Naming

- React components: `PascalCase.tsx`
- Utilities: `camelCase.ts`
- Constants: `UPPER_SNAKE_CASE.ts`
- Types: `PascalCase.types.ts`

## Testing Guidelines

### Unit Tests

- Write tests for all business logic
- Aim for 80% code coverage
- Use descriptive test names

```typescript
describe('QueryService', () => {
  it('should execute query and return results', async () => {
    // Test implementation
  });
});
```

### Integration Tests

- Test API endpoints
- Test database interactions
- Test external service integrations

### E2E Tests

- Test critical user flows
- Test dashboard creation
- Test data visualization

## Documentation

### Code Documentation

- Add JSDoc comments for public APIs
- Document complex logic
- Include usage examples

```typescript
/**
 * Executes a SQL query against the specified data source
 * @param queryId - The ID of the query to execute
 * @param parameters - Optional query parameters
 * @returns Query results with caching information
 */
async execute(queryId: string, parameters?: any): Promise<QueryResult> {
  // Implementation
}
```

### README Updates

- Update README for new features
- Add examples for new functionality
- Update configuration documentation

### API Documentation

- Update Swagger/OpenAPI specs
- Add request/response examples
- Document authentication requirements

## Questions?

If you have questions:

1. Check existing issues and discussions
2. Read the documentation
3. Ask in GitHub Discussions
4. Contact maintainers

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project website (coming soon)

Thank you for contributing! 🎉

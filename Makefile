.PHONY: help install dev build test clean docker-up docker-down docker-logs migrate seed

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	pnpm install

dev: ## Start development servers
	pnpm run dev

dev-web: ## Start web development server
	pnpm run dev:web

dev-api: ## Start API development server
	pnpm run dev:api

build: ## Build all packages
	pnpm run build

build-web: ## Build web package
	pnpm run build:web

build-api: ## Build API package
	pnpm run build:api

test: ## Run tests
	pnpm run test

lint: ## Run linter
	pnpm run lint

type-check: ## Run TypeScript type checking
	pnpm run type-check

clean: ## Clean all build artifacts and dependencies
	pnpm run clean

docker-up: ## Start Docker containers
	docker-compose up -d

docker-down: ## Stop Docker containers
	docker-compose down

docker-logs: ## Show Docker logs
	docker-compose logs -f

docker-rebuild: ## Rebuild and restart Docker containers
	docker-compose down
	docker-compose build --no-cache
	docker-compose up -d

migrate: ## Run database migrations
	cd apps/api && pnpm prisma migrate dev

migrate-deploy: ## Deploy database migrations to production
	cd apps/api && pnpm prisma migrate deploy

seed: ## Seed database with sample data
	cd apps/api && pnpm run db:seed

db-studio: ## Open Prisma Studio
	cd apps/api && pnpm prisma studio

db-reset: ## Reset database (WARNING: This will delete all data)
	cd apps/api && pnpm prisma migrate reset

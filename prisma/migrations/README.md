# Nika Browser - Database Migrations

This directory contains Prisma migration files for the Nika Browser database schema.

## Running Migrations

```bash
# Development
cd backend
npx prisma migrate dev

# Production
npx prisma migrate deploy
```

## Creating New Migrations

```bash
npx prisma migrate dev --name migration_name
```

## Database Schema

See `prisma/schema.prisma` for the complete database schema definition.

## Models

- **User** - User accounts and authentication
- **Profile** - Browser profiles with fingerprints
- **Automation** - Automation scripts and recorded actions
- **Subscription** - User subscription tiers and billing
- **TestRun** - Automation test execution records
- **Session** - Active user sessions for authentication

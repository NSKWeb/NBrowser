# Nika Browser - Setup Guide

This guide will help you set up the Nika Browser development environment.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20.x or higher
- **Git** 2.x
- **PostgreSQL** 14+ (or use Docker)
- **Docker & Docker Compose** (optional, for database)

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/nika-browser.git
cd nika-browser
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all workspace packages
npm install --workspaces
```

### 3. Environment Setup

#### Backend

```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env with your settings
nano .env
```

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://nika_user:nika_password@localhost:5432/nika_browser"

# JWT
JWT_SECRET="your-super-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"

# Server
PORT=4000
NODE_ENV=development
CORS_ORIGIN="http://localhost:3000"
```

#### Web

```bash
cd ../web

# Copy environment template
cp .env.local.example .env.local
```

### 4. Database Setup

#### Option A: Using Docker

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services
docker-compose ps
```

#### Option B: Local PostgreSQL

Create the database and user:

```sql
CREATE USER nika_user WITH PASSWORD 'nika_password';
CREATE DATABASE nika_browser OWNER nika_user;
GRANT ALL PRIVILEGES ON DATABASE nika_browser TO nika_user;
```

### 5. Run Migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 6. Start Development Servers

You can start each service in separate terminals:

#### Backend (Terminal 1)
```bash
cd backend
npm run dev
# Server runs on http://localhost:4000
```

#### Web (Terminal 2)
```bash
cd web
npm run dev
# App runs on http://localhost:3000
```

#### Desktop (Terminal 3)
```bash
cd desktop
npm run dev
# Or for Electron: npm run electron:dev
```

### 7. Verify Installation

1. Open http://localhost:3000 in your browser
2. Click "Get Started" to create an account
3. Verify you can log in and access the dashboard

## Project Structure

```
nika-browser/
├── desktop/           # Electron desktop app
│   ├── src/          # React components & pages
│   ├── dist/         # Built files
│   └── vite.config.ts
├── web/              # Next.js web app
│   ├── src/
│   │   ├── app/      # App Router pages
│   │   ├── components/  # UI components
│   │   └── lib/      # Utilities
│   └── public/
├── backend/          # Node.js API
│   ├── src/
│   │   ├── routes/   # API endpoints
│   │   ├── middleware/  # Auth, error handling
│   │   └── services/ # Business logic
│   └── prisma/
├── prisma/           # Database schema
│   └── migrations/
└── docker-compose.yml
```

## Available Scripts

### Root Level
```bash
npm install          # Install all dependencies
npm run dev:backend  # Start backend dev server
npm run dev:web      # Start web dev server
npm run dev:desktop  # Start desktop dev server
npm run build        # Build all packages
```

### Backend
```bash
cd backend
npm run dev          # Start with hot reload
npm run build        # Build for production
npm run start        # Run production build
npm run lint         # Lint code
npm run test         # Run tests
```

### Web
```bash
cd web
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Run production server
npm run lint         # Lint code
```

### Desktop
```bash
cd desktop
npm run dev          # Start Vite dev server
npm run build        # Build Electron app
npm run electron     # Run Electron app
npm run electron:dev # Run with hot reload
```

## Database Management

### Prisma Commands

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# Generate Prisma Client
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio
```

### Seed Data

```bash
cd backend
npx prisma db seed
```

## Troubleshooting

### Port Already in Use

If you get an error about a port being in use:

```bash
# Find the process using the port
lsof -i :3000
# or
netstat -ano | findstr :3000

# Kill the process
kill <PID>
```

### Database Connection Issues

1. Check PostgreSQL is running:
   ```bash
   # Docker
   docker-compose ps
   
   # Or local
   pg_isready
   ```

2. Verify DATABASE_URL in `.env`

3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

### Module Not Found Errors

Try reinstalling dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Electron Build Issues

Ensure you have the required system dependencies:
```bash
# Ubuntu/Debian
sudo apt-get install build-essential libnss3 libatk-bridge2.0-0 \
  libdrm2 libxkbcommon0 libgbm1 libasound2
```

## Development Workflow

1. Create a new branch for your feature:
   ```bash
   git checkout -b feature/your-feature
   ```

2. Make changes and commit:
   ```bash
   git add .
   git commit -m "Add your feature"
   ```

3. Push and create a PR:
   ```bash
   git push origin feature/your-feature
   ```

## Production Deployment

### Build All Packages

```bash
npm run build
```

### Docker Production

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Environment Variables

Make sure to set all required environment variables in your production environment:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Strong random string (64+ chars)
- `JWT_REFRESH_SECRET` - Strong random string
- `NODE_ENV=production`
- `CORS_ORIGIN` - Your production domain

## Getting Help

- Check the [API Documentation](API.md)
- Review existing issues on GitHub
- Create a new issue for bugs or feature requests

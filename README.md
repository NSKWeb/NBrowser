# Nika Browser - Next Generation Browser Automation Platform

Nika Browser is a powerful desktop + web platform for browser automation, profile management, and task scripting. Built with modern technologies for performance, security, and developer experience.

## 🌟 Features

- **Multi-Platform**: Electron desktop app + Next.js web platform
- **Profile Management**: Create, manage, and organize browser profiles with unique fingerprints
- **Automation Engine**: Visual scripting and recorded action playback
- **Secure Authentication**: JWT-based auth with bcrypt password hashing
- **Modern Design**: Dark theme with purple/cyan accents, smooth animations
- **Production Ready**: PostgreSQL database, Docker support, TypeScript throughout

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ 
- PostgreSQL 14+
- Docker & Docker Compose (optional)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/nika-browser.git
   cd nika-browser
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install all workspace packages
   npm install --workspaces
   ```

3. **Set up environment variables**
   ```bash
   # Copy environment templates
   cp backend/.env.example backend/.env
   cp web/.env.local.example web/.env.local
   ```

4. **Start database (Docker)**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   cd backend && npx prisma migrate dev
   ```

6. **Start development servers**
   ```bash
   # Terminal 1: Start backend
   npm run dev:backend

   # Terminal 2: Start web
   npm run dev:web

   # Terminal 3: Start desktop
   npm run dev:desktop
   ```

## 📁 Project Structure

```
nika-browser/
├── desktop/              # Electron desktop application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # App pages
│   │   ├── styles/       # Tailwind + custom CSS
│   │   ├── main.js       # Electron main process
│   │   └── preload.js    # Preload scripts
│   ├── package.json
│   └── tailwind.config.js
│
├── web/                  # Next.js web platform
│   ├── src/
│   │   ├── app/          # Next.js App Router pages
│   │   ├── components/   # Reusable components
│   │   ├── lib/          # Utilities & clients
│   │   └── styles/       # Global styles
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/              # Node.js API server
│   ├── src/
│   │   ├── routes/       # API endpoints
│   │   ├── models/       # Database models
│   │   ├── middleware/   # Auth, logging, error handling
│   │   └── services/     # Business logic
│   ├── package.json
│   └── .env.example
│
├── prisma/               # Database schema & migrations
│   ├── schema.prisma
│   └── migrations/
│
├── docker-compose.yml
├── package.json
└── .gitignore
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Desktop | Electron 28, React 19, TypeScript |
| Web | Next.js 15, React 19, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Styling | Tailwind CSS 4 |
| Auth | JWT, bcrypt |
| DevOps | Docker, GitHub Actions |

## 📚 Documentation

- [Setup Guide](SETUP.md) - Detailed installation instructions
- [API Documentation](API.md) - REST API reference
- [Component Library](web/src/components/README.md) - Design system components

## 🎨 Design System

Nika Browser uses a custom design system built on Tailwind CSS:

- **Primary Colors**: Purple to Blue gradient (`#6366f1` → `#3b82f6`)
- **Background**: Deep dark tones (`#0f172a`, `#1e293b`)
- **Accent**: Neon cyan (`#06b6d4`)
- **Typography**: Inter font family

### Core Components

- `Button` - Primary, secondary, ghost, danger variants
- `Input` - Text, email, password with validation
- `Modal/Dialog` - Accessible modal dialogs
- `Card` - Profile and automation cards
- `Badge` - Status indicators
- `Toast` - Notification system
- `Sidebar` - Navigation component

## 🔐 Authentication

The platform uses JWT-based authentication:

1. **Registration**: Email/password with bcrypt hashing
2. **Login**: Returns access + refresh tokens
3. **Refresh**: Token rotation for session management
4. **Protection**: Middleware validates tokens on protected routes

## 🧪 Testing

```bash
# Run all tests
npm test

# Run backend tests
npm run test:backend

# Run web tests
npm run test:web
```

## 📦 Building for Production

### Desktop App
```bash
cd desktop
npm run build
```

### Web App
```bash
cd web
npm run build
```

### Backend
```bash
cd backend
npm run build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Electron](https://electronjs.org/) - Desktop app framework
- [Next.js](https://nextjs.org/) - React framework
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Prisma](https://www.prisma.io/) - Next-generation ORM

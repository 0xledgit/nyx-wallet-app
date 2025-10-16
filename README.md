# Nyx Wallet Frontend

A modern, minimalist frontend application for interacting with the Nyx Wallet API service. Built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

- 🔐 **Authentication**: Email + OTP and Google OAuth support
- 💳 **Wallet Management**: Create, view, and manage multiple wallets
- 🔗 **Multi-blockchain**: Support for Ethereum and Polygon networks
- 🎨 **Modern UI**: Clean, minimalist design with Tailwind CSS
- 📱 **Responsive**: Mobile-first design approach
- 🏗️ **Modular Architecture**: Well-organized component structure

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Package Manager**: Bun

## Project Structure

```
src/
├── app/                    # Next.js app directory
├── components/             # Shared components
│   └── ui/                # Reusable UI components
├── modules/               # Feature modules
│   ├── auth/             # Authentication components
│   ├── wallet/           # Wallet management
│   └── transactions/     # Transaction handling
├── hooks/                # Custom React hooks
├── lib/                  # Utilities and API client
├── types/                # TypeScript type definitions
└── styles/               # Global styles
```

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Nyx Wallet API running on `http://localhost:3001`

### Installation

1. Install dependencies:
```bash
bun install
```

2. Set up environment variables:
```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=Nyx Wallet
```

3. Start the development server:
```bash
bun dev
```

The application will be available at `http://localhost:3000`.

## Available Scripts

- `bun dev` - Start development server
- `bun build` - Build for production
- `bun start` - Start production server
- `bun lint` - Run ESLint
- `bun type-check` - Run TypeScript type checking

## API Integration

The frontend integrates with the Nyx Wallet API through a centralized API client (`src/lib/api.ts`). Key features include:

- **Authentication**: JWT token management
- **API Key Support**: For client identification
- **Error Handling**: Centralized error processing
- **Request Interceptors**: Automatic token and API key injection

### Authentication Flow

1. User enters email address
2. System sends OTP to email
3. User enters OTP code
4. JWT token is stored and used for subsequent requests
5. Demo mode available for testing

### Wallet Operations

- Create new wallets (Ethereum/Polygon, Mainnet/Testnet)
- View wallet details and balances
- Manage multiple wallets
- View transaction history
- Export private keys and mnemonics

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Nyx Wallet API base URL | `http://localhost:3001` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `Nyx Wallet` |

## Development Guidelines

### Code Style

- Use TypeScript for type safety
- Follow ESLint configuration
- Use functional components with hooks
- Implement proper error boundaries
- Use custom hooks for business logic

### Component Organization

- **UI Components**: Reusable, styled components in `components/ui/`
- **Feature Modules**: Business logic grouped by feature in `modules/`
- **Custom Hooks**: Shared logic in `hooks/`
- **Types**: TypeScript definitions in `types/`

## Security Considerations

- JWT tokens are stored in localStorage
- API keys are handled securely
- No sensitive data is logged
- Proper input validation with Zod schemas
- HTTPS should be used in production

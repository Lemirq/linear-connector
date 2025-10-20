# Linear AI Assistant

A simplified Next.js application that provides an AI-powered chat interface connected to Linear via MCP (Model Context Protocol).

## Features

- 🔐 **Email Authentication** - Magic link-based authentication via Supabase Auth
- 🔗 **Linear Integration** - OAuth connection to Linear workspace
- 💬 **AI Chat Interface** - Chat with AI about your Linear issues and projects
- 🤖 **MCP Integration** - AI has direct access to Linear data via Model Context Protocol

## Architecture

### Core Components

```
app/
├── (auth)/
│   └── login/               # Email login page with magic link
├── api/
│   ├── auth/               # Authentication endpoints
│   │   ├── signin/         # Send magic link
│   │   ├── callback/       # Handle auth callback
│   │   └── signout/        # Sign out
│   ├── completion/         # AI completion endpoint with MCP
│   └── linear/
│       └── oauth/          # Linear OAuth flow
│           ├── start/      # Initiate OAuth
│           └── callback/   # Handle OAuth callback
├── chat/                   # Protected chat interface
├── config/
│   └── mcp.ts             # MCP configuration
└── server/
    ├── crypto.ts          # Token encryption/decryption
    ├── supabase.ts        # Supabase client
    └── linearMcpClient.ts # Linear MCP client helper
```

### Key Simplifications

1. **No Database Storage** - Linear tokens are stored in Supabase Auth user metadata instead of separate tables
2. **Single Chat Interface** - One focused chat page instead of multiple dashboards
3. **MCP Direct Integration** - AI directly connects to Linear MCP server with user's token
4. **Minimal Routes** - Only essential authentication and AI endpoints

## Setup

### Prerequisites

- Node.js 18+
- Supabase account
- Linear account
- OpenAI API key

### Environment Variables

Create a `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Linear OAuth
LINEAR_OAUTH_CLIENT_ID=your_linear_client_id
LINEAR_OAUTH_CLIENT_SECRET=your_linear_client_secret
LINEAR_ENCRYPTION_SECRET=your_32_char_encryption_secret

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to start.

## User Flow

1. **Landing Page** → Click "Get Started"
2. **Login** → Enter email, receive magic link
3. **Email** → Click link to authenticate
4. **Chat Page** → Click "Connect Linear" to authorize
5. **Linear OAuth** → Grant permissions
6. **Chat** → Start chatting with AI about your Linear workspace

## How It Works

### Authentication

- Uses Supabase Auth with magic link (OTP)
- Protected routes via Next.js middleware
- Session managed with cookies

### Linear Integration

- OAuth 2.0 flow to get user's Linear access token
- Token encrypted and stored in Supabase Auth user metadata
- Token used to authenticate with Linear MCP server

### AI Chat

- Frontend uses Vercel AI SDK's `useChat` hook
- Backend `/api/completion` endpoint:
  1. Authenticates user via Supabase
  2. Retrieves and decrypts Linear token
  3. Connects to Linear MCP server with token
  4. Streams AI responses with Linear tool access
  5. AI can query and manipulate Linear data through MCP

### MCP (Model Context Protocol)

The Linear MCP server provides tools for:

- Listing issues, projects, teams
- Creating and updating issues
- Searching Linear data
- Managing assignees, labels, etc.

These tools are automatically available to the AI during chat.

## API Endpoints

### Authentication

- `POST /api/auth/signin` - Send magic link email
- `GET /api/auth/callback` - Handle auth callback
- `POST /api/auth/signout` - Sign out user

### Linear OAuth

- `GET /api/linear/oauth/start` - Start OAuth flow
- `GET /api/linear/oauth/callback` - Handle OAuth callback

### AI

- `POST /api/completion` - Stream AI responses with Linear MCP access

## Security

- ✅ Linear tokens encrypted with AES-256-GCM
- ✅ Tokens stored in Supabase Auth (not exposed to client)
- ✅ OAuth state validation
- ✅ Protected routes with middleware
- ✅ HTTP-only cookies for sessions

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Auth**: Supabase Auth
- **AI**: OpenAI GPT-4 via Vercel AI SDK
- **MCP**: Linear MCP Server
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Development

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Future Enhancements

Potential features that were removed but could be added back:

- Dashboard with Linear insights
- Task management UI
- Settings page
- Analytics and reporting
- Voice interface
- Mobile app

## License

MIT

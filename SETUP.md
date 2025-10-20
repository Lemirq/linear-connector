# Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once created, go to Project Settings → API
3. Copy your project URL and anon key
4. No database tables needed - we use Auth only!

### 3. Set Up Linear OAuth

1. Go to [Linear Settings → API](https://linear.app/settings/api)
2. Create a new OAuth application:
   - **Name**: Linear AI Assistant
   - **Callback URL**: `http://localhost:3000/api/linear/oauth/callback`
   - **Scopes**: Select `read` and `write`
3. Copy the Client ID and Client Secret

### 4. Get OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an API key
3. Copy the key (starts with `sk-`)

### 5. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# Linear OAuth
LINEAR_OAUTH_CLIENT_ID=your_linear_client_id
LINEAR_OAUTH_CLIENT_SECRET=your_linear_client_secret

# Generate a random 32+ character string for encryption
LINEAR_ENCRYPTION_SECRET=your_random_32_character_secret_here

# OpenAI
OPENAI_API_KEY=sk-xxxxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Note**: For `LINEAR_ENCRYPTION_SECRET`, generate a secure random string:

```bash
openssl rand -base64 32
```

### 6. Run the App

```bash
npm run dev
```

Visit `http://localhost:3000`

## Testing the Flow

1. Click "Get Started" on the homepage
2. Enter your email and click "Send Magic Link"
3. Check your email and click the link
4. You'll be redirected to the chat page
5. Click "Connect Linear" in the header
6. Authorize the app in Linear
7. You'll be redirected back to chat
8. Start chatting! Try: "What issues are assigned to me?"

## Production Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add all environment variables from `.env.local`
5. Update `NEXT_PUBLIC_APP_URL` to your Vercel URL
6. Deploy!

### Update Linear OAuth Callback

After deploying, add your production callback URL to Linear OAuth settings:

- `https://your-app.vercel.app/api/linear/oauth/callback`

### Update Supabase Auth

In Supabase dashboard:

1. Go to Authentication → URL Configuration
2. Add your production URL to Site URL
3. Add your production callback URL to Redirect URLs:
   - `https://your-app.vercel.app/api/auth/callback`

## Troubleshooting

### "Unauthorized" error in chat

- Make sure you're logged in
- Check that Supabase environment variables are correct
- Try signing out and back in

### Linear connection fails

- Verify Linear OAuth credentials are correct
- Check callback URL matches exactly
- Make sure encryption secret is set

### AI doesn't have Linear access

- Connect Linear using the button in chat header
- Check that Linear token is being stored (sign in to Supabase and check user metadata)
- Try disconnecting and reconnecting Linear

### Type errors when running

These are expected during development. Run:

```bash
npm run build
```

If build succeeds, the app is working correctly.

## Environment Variables Reference

| Variable                     | Description                         | Where to Get                            |
| ---------------------------- | ----------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`   | Your Supabase project URL           | Supabase Project Settings → API         |
| `SUPABASE_ANON_KEY`          | Public anon key                     | Supabase Project Settings → API         |
| `SUPABASE_SERVICE_ROLE_KEY`  | Service role key (keep secret!)     | Supabase Project Settings → API         |
| `LINEAR_OAUTH_CLIENT_ID`     | Linear OAuth client ID              | Linear Settings → API                   |
| `LINEAR_OAUTH_CLIENT_SECRET` | Linear OAuth client secret          | Linear Settings → API                   |
| `LINEAR_ENCRYPTION_SECRET`   | Random string for encrypting tokens | Generate with `openssl rand -base64 32` |
| `OPENAI_API_KEY`             | OpenAI API key                      | OpenAI Platform                         |
| `NEXT_PUBLIC_APP_URL`        | Your app's URL                      | `http://localhost:3000` for dev         |

## Next Steps

- Customize the AI system prompt in `/app/api/completion/route.ts`
- Add more pages or features as needed
- Deploy to production
- Monitor usage and costs in OpenAI dashboard

## Support

If you run into issues:

1. Check the console for errors
2. Verify all environment variables are set
3. Check that services (Supabase, Linear, OpenAI) are accessible
4. Review the README.md for architecture details

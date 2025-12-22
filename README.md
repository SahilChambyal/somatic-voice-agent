# 🎙️ Auralis — Somatic Voice Intelligence Platform

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss)

**A next-generation voice AI platform with emotional intelligence, professional control, and expressive depth.**

[Demo](#demo) • [Features](#-features) • [Installation](#-local-installation) • [Deployment](#️-cloud-deployment) • [Configuration](#-configuration)

</div>

---

## 📖 Overview

**Auralis** is a sophisticated real-time voice AI platform that provides a unified interface to interact with multiple voice AI providers. Each agent has its own unique personality, visual identity, and capabilities — from emotional understanding to professional precision.

The platform features:
- 🎨 Stunning 3D visualizations with Three.js and custom GLSL shaders
- 🔊 Real-time voice interactions via WebRTC
- 🎭 Three distinct AI personalities
- 🔐 Built-in authentication system
- 📱 Fully responsive design

---

## 🤖 The Auralis Trinity

| Agent | Provider | Description |
|-------|----------|-------------|
| **Pulse** | [Hume AI](https://hume.ai) | The emotional core — understands human affect through tone, cadence, and context with real-time emotion scoring |
| **Forge** | [ElevenLabs](https://elevenlabs.io) | Built for precision — customizable, professional-grade voices with multiple voice options (Veda, Rachel, Allison, Mira) |
| **Muse** | [Sesame AI](https://sesame.com) | The expressive engine — rich, dynamic speech with warmth and creativity. Choose between Miles or Maya characters |

---

## ✨ Features

- **🎙️ Multi-Provider Voice AI** — Seamlessly switch between Hume, ElevenLabs, and Sesame AI
- **🌊 Real-time Visualization** — Animated 3D WebGL orbs with custom GLSL shaders respond to voice activity
- **📝 Live Transcription** — See what you're saying in real-time via Web Speech API
- **😊 Emotion Analysis** — Hume agent displays prosody scores showing detected emotions
- **🎤 Voice Selection** — Choose from multiple voices in ElevenLabs agent
- **👤 Character Selection** — Pick Miles or Maya personality in Sesame agent
- **🔐 Authentication** — Secure access with username/password protection
- **🎚️ Volume Control** — Global volume management with mute functionality
- **✨ Page Transitions** — Smooth circular ripple expansion animations
- **📱 Responsive Design** — Works beautifully on desktop and mobile
- **🎨 Gooey Text Effects** — Morphing text animations on the landing page
- **🤖 3D Robot Scene** — Interactive Spline 3D robot on agent pages

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Framework** | Next.js 16 (App Router) |
| **UI Library** | React 19 |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4, Framer Motion |
| **3D Graphics** | Three.js, React Three Fiber, Spline, Custom GLSL Shaders |
| **Voice APIs** | Hume AI, ElevenLabs, Sesame AI |
| **Real-time** | WebRTC, WebSockets, Web Speech API |

---

## 📦 Local Installation

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.17 or later — [Download](https://nodejs.org/)
- **npm** 9+ or **yarn** 1.22+ or **pnpm** 8+
- A modern browser with microphone support

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/somatic-voice-agent.git
cd somatic-voice-agent
```

### Step 2: Install Dependencies

```bash
# Using npm
npm install

# Using yarn
yarn install

# Using pnpm
pnpm install
```

### Step 3: Configure Environment Variables

1. Copy the example environment file:

```bash
cp .env.example .env.local
```

2. Open `.env.local` and fill in your credentials:

```env
# ===========================================
# Authentication (Required)
# ===========================================
AUTH_USERNAME=your_username
AUTH_PASSWORD=your_secure_password

# ===========================================
# Hume AI (Required for Pulse agent)
# ===========================================
# Get your API keys from: https://platform.hume.ai/
HUME_API_KEY=your_hume_api_key
HUME_SECRET_KEY=your_hume_secret_key
HUME_SYSTEM_PROMPT="You are a somatic AI voice agent designed to calm a high-stress executive in real time"
HUME_CONFIG_ID=optional_config_id

# ===========================================
# ElevenLabs (Required for Forge agent)
# ===========================================
# Get your API key from: https://elevenlabs.io/
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_AGENT_ID=your_agent_id

# ===========================================
# Sesame AI (Required for Muse agent)
# ===========================================
SESAME_ID_TOKEN=your_sesame_id_token
```

### Step 4: Run the Development Server

```bash
# Using npm
npm run dev

# Using yarn
yarn dev

# Using pnpm
pnpm dev
```

### Step 5: Open the Application

Open [http://localhost:3000](http://localhost:3000) in your browser.

You'll see the login page. Enter the credentials you set in `AUTH_USERNAME` and `AUTH_PASSWORD`.

---

## 🔑 Getting API Keys

### Hume AI (for Pulse agent)

1. Go to [Hume AI Platform](https://platform.hume.ai/)
2. Create an account or sign in
3. Navigate to **API Keys** in your dashboard
4. Create a new API key and note both the **API Key** and **Secret Key**
5. (Optional) Create a custom EVI configuration and note the **Config ID**

### ElevenLabs (for Forge agent)

1. Go to [ElevenLabs](https://elevenlabs.io/)
2. Create an account or sign in
3. Navigate to **Profile Settings** → **API Keys**
4. Generate a new API key
5. Go to **Conversational AI** and create an agent
6. Note your **Agent ID** from the agent settings

### Sesame AI (for Muse agent)

1. Go to [Sesame AI](https://sesame.com/)
2. Create an account or sign in
3. Access the developer portal to obtain your **ID Token**

---

## ☁️ Cloud Deployment

### Option 1: Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

#### Using Vercel CLI

1. Install Vercel CLI:

```bash
npm install -g vercel
```

2. Deploy:

```bash
vercel
```

3. Follow the prompts to link your project.

4. Add environment variables in the Vercel dashboard:
   - Go to your project → **Settings** → **Environment Variables**
   - Add all variables from your `.env.local` file

#### Using Vercel Dashboard

1. Push your code to GitHub, GitLab, or Bitbucket
2. Go to [Vercel](https://vercel.com/new)
3. Import your repository
4. Configure environment variables during setup
5. Click **Deploy**

### Option 2: Netlify

1. Push your code to GitHub

2. Go to [Netlify](https://app.netlify.com/start)

3. Connect your repository

4. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`

5. Add environment variables in **Site settings** → **Environment variables**

6. Deploy

### Option 3: Docker

#### Create a Dockerfile

Create a `Dockerfile` in your project root:

```dockerfile
# Base image
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

#### Update next.config.ts

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

#### Build and Run

```bash
# Build the Docker image
docker build -t auralis-voice-agent .

# Run the container
docker run -p 3000:3000 --env-file .env.local auralis-voice-agent
```

### Option 4: AWS (Elastic Beanstalk)

1. Install the AWS CLI and EB CLI:

```bash
pip install awscli awsebcli
```

2. Initialize Elastic Beanstalk:

```bash
eb init
```

3. Create and deploy:

```bash
eb create auralis-production
eb deploy
```

4. Set environment variables:

```bash
eb setenv AUTH_USERNAME=your_username AUTH_PASSWORD=your_password HUME_API_KEY=xxx ...
```

### Option 5: Google Cloud Run

1. Install Google Cloud CLI

2. Build and push to Container Registry:

```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/auralis-voice-agent
```

3. Deploy to Cloud Run:

```bash
gcloud run deploy auralis-voice-agent \
  --image gcr.io/YOUR_PROJECT_ID/auralis-voice-agent \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars "AUTH_USERNAME=xxx,AUTH_PASSWORD=xxx,..."
```

### Option 6: Azure App Service

1. Install Azure CLI

2. Create a resource group and app:

```bash
az group create --name auralis-rg --location eastus
az appservice plan create --name auralis-plan --resource-group auralis-rg --sku B1 --is-linux
az webapp create --resource-group auralis-rg --plan auralis-plan --name auralis-voice-agent --runtime "NODE:18-lts"
```

3. Deploy:

```bash
az webapp up --name auralis-voice-agent --resource-group auralis-rg
```

4. Set environment variables:

```bash
az webapp config appsettings set --resource-group auralis-rg --name auralis-voice-agent --settings AUTH_USERNAME=xxx AUTH_PASSWORD=xxx ...
```

---

## 📁 Project Structure

```
somatic-voice-agent/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page with orbs
│   ├── layout.tsx                # Root layout
│   ├── client-layout.tsx         # Client providers (Auth, Volume, Transitions)
│   ├── globals.css               # Global styles
│   ├── hume-agent/               # Hume AI agent page
│   │   └── page.tsx
│   ├── eleven-labs-agent/        # ElevenLabs agent page
│   │   └── page.tsx
│   ├── sesame-agent/             # Sesame AI agent page
│   │   └── page.tsx
│   └── api/                      # API routes
│       ├── auth/login/           # Authentication endpoint
│       ├── eleven-labs/          # ElevenLabs signed URL generation
│       └── sesame/               # Sesame auth token proxy
│
├── components/                   # React components
│   ├── hume-client.tsx           # Hume voice client with emotion scores
│   ├── sesame-client.tsx         # Sesame WebRTC client with character selection
│   ├── navbar.tsx                # Navigation bar with volume control
│   ├── login-form.tsx            # Authentication form
│   ├── auth-guard.tsx            # Route protection wrapper
│   └── ui/                       # UI components
│       ├── orb.tsx               # WebGL 3D orb with GLSL shaders
│       ├── gooey-text-morphing.tsx # Morphing text effect
│       ├── wavy-background.tsx   # Animated wave canvas background
│       ├── spotlight.tsx         # Dynamic spotlight effect
│       ├── splite.tsx            # Spline 3D scene wrapper
│       └── button.tsx            # Styled button component
│
├── lib/                          # Utilities & contexts
│   ├── auth-context.tsx          # Authentication state management
│   ├── volume-context.tsx        # Global volume control
│   ├── page-transition.tsx       # Ripple transition animations
│   └── utils.ts                  # Helper functions (cn)
│
├── public/                       # Static assets
│   ├── icon.png                  # App icon
│   └── apple-icon.png            # Apple touch icon
│
├── .env.example                  # Environment template
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies & scripts
└── LICENSE                       # MIT License
```

---

## 🔧 Configuration

### Customizing the Agents

Each agent can be customized by modifying its respective component:

- **Pulse (Hume):** `components/hume-client.tsx` — Includes sidebar for voice, model, temperature, and system prompt
- **Forge (ElevenLabs):** `app/eleven-labs-agent/page.tsx` — Voice selection dropdown
- **Muse (Sesame):** `components/sesame-client.tsx` — Character toggle (Miles/Maya)

### Changing Colors

Agent colors are defined in `app/page.tsx`:

```typescript
const agents = [
  {
    id: "pulse",
    name: "Auralis · Pulse",
    colors: ["#2563eb", "#2dd4bf"] as [string, string], // Blue to Teal
    // ...
  },
  {
    id: "forge",
    name: "Auralis · Forge",
    colors: ["#9333ea", "#f472b6"] as [string, string], // Purple to Pink
    // ...
  },
  {
    id: "muse",
    name: "Auralis · Muse",
    colors: ["#f97316", "#fbbf24"] as [string, string], // Orange to Yellow
    // ...
  },
];
```

### Modifying the System Prompt

Set the `HUME_SYSTEM_PROMPT` environment variable to customize the Hume agent's personality:

```env
HUME_SYSTEM_PROMPT="You are a friendly AI assistant that helps users with their daily tasks"
```

### Adding New Voices (ElevenLabs)

Edit the `voiceOptions` array in `app/eleven-labs-agent/page.tsx`:

```typescript
const voiceOptions = [
  { id: "default", name: "Default Voice" },
  { id: "your_voice_id", name: "Your Voice Name" },
  // Add more voices...
];
```

---

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| **Microphone not working** | Ensure you're on HTTPS (required for WebRTC) and have granted microphone permissions |
| **Connection failed** | Check that all API keys are correctly set in `.env.local` |
| **Build errors** | Run `npm install` again and ensure Node.js 18+ is installed |
| **CORS errors** | Ensure API routes are correctly configured for your deployment domain |
| **WebGL context lost** | The orb component handles this automatically, but refreshing may help |
| **Speech recognition not working** | Use Chrome or Edge for best Web Speech API support |

### Browser Support

| Browser | Support |
|---------|---------|
| Chrome | ✅ Full support (recommended) |
| Edge | ✅ Full support |
| Firefox | ⚠️ Limited (no Web Speech API) |
| Safari | ⚠️ Limited WebRTC support |

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint for code quality |

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style (TypeScript, functional components)
- Use semantic commit messages
- Add comments for complex logic
- Test on multiple browsers before submitting

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Hume AI](https://hume.ai) for emotional intelligence APIs
- [ElevenLabs](https://elevenlabs.io) for voice synthesis
- [Sesame AI](https://sesame.com) for expressive voice AI
- [Vercel](https://vercel.com) for hosting and Next.js
- [Three.js](https://threejs.org) for 3D graphics
- [Spline](https://spline.design) for 3D scene design
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Framer Motion](https://www.framer.com/motion/) for animations

---

<div align="center">

**Built with ❤️ using Next.js and Voice AI**

[⬆ Back to Top](#️-auralis--somatic-voice-intelligence-platform)

</div>

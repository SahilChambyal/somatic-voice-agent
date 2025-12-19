# Auralis — Somatic Voice Intelligence

A next-generation voice AI platform featuring three distinct voice agents with emotional intelligence, professional control, and expressive depth. Built with Next.js 16, React 19, and premium animated UI components.

![Auralis](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)

## ✨ Features

- **Three Voice AI Integrations** — Hume AI, ElevenLabs, and Sesame AI
- **Premium Animated UI** — WebGL-powered orbs with custom GLSL shaders
- **3D Interactive Elements** — Spline scenes with mouse-tracking robots
- **Real-time Transcription** — See what you're saying as you speak
- **Voice Selection** — Choose from multiple voices (ElevenLabs)
- **Character Selection** — Pick your AI persona (Sesame)
- **Smooth Page Transitions** — Ripple effect animations
- **Volume Control** — Global mute and volume slider
- **Authentication** — Simple login protection

## 🎭 Voice Agents

### Auralis · Pulse (Hume AI)
The emotional core. Deeply understands human affect through tone, cadence, and context for emotionally aligned responses.

### Auralis · Forge (ElevenLabs)
Built for precision and control. Professional-grade voices with selection options:
- Veda (Default)
- Rachel
- Allison
- Mira

### Auralis · Muse (Sesame AI)
The expressive engine. Rich, dynamic speech with warmth and personality. Choose between:
- Miles
- Maya

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/somatic-voice-agent.git
cd somatic-voice-agent
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Fill in your API keys in `.env.local`:
```env
# Authentication
AUTH_USERNAME=your_username
AUTH_PASSWORD=your_secure_password

# Hume AI (https://platform.hume.ai/)
HUME_API_KEY=your_hume_api_key
HUME_SECRET_KEY=your_hume_secret_key
HUME_SYSTEM_PROMPT="Your custom system prompt"  # Optional
HUME_CONFIG_ID=your_config_id                    # Optional

# ElevenLabs (https://elevenlabs.io/)
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_AGENT_ID=your_agent_id

# Sesame AI
SESAME_ID_TOKEN=your_sesame_id_token
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
somatic-voice-agent/
├── app/
│   ├── api/                    # Backend API routes
│   │   ├── auth/login/         # Authentication endpoint
│   │   ├── eleven-labs/        # ElevenLabs signed URL generation
│   │   └── sesame/             # Sesame AI endpoints
│   ├── eleven-labs-agent/      # ElevenLabs voice agent page
│   ├── hume-agent/             # Hume EVI agent page
│   ├── sesame-agent/           # Sesame AI agent page
│   ├── layout.tsx              # Root layout
│   ├── client-layout.tsx       # Client providers wrapper
│   └── page.tsx                # Home page with agent selection
├── components/
│   ├── ui/                     # Reusable UI components
│   │   ├── orb.tsx             # Animated WebGL orb
│   │   ├── wavy-background.tsx # Animated wave background
│   │   ├── gooey-text-morphing.tsx
│   │   ├── spotlight.tsx       # Dynamic spotlight effect
│   │   └── splite.tsx          # Spline 3D scene
│   ├── hume-client.tsx         # Hume voice client
│   ├── sesame-client.tsx       # Sesame WebRTC client
│   ├── auth-guard.tsx          # Authentication wrapper
│   ├── login-form.tsx          # Login UI
│   └── navbar.tsx              # Navigation with volume control
└── lib/
    ├── auth-context.tsx        # Auth state management
    ├── volume-context.tsx      # Global volume control
    ├── page-transition.tsx     # Ripple transitions
    └── utils.ts                # Utility functions
```

## 🎨 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS 4
- **3D Graphics**: Three.js, React Three Fiber, Spline
- **Animations**: Framer Motion, Custom GLSL Shaders
- **Voice SDKs**: 
  - `@humeai/voice-react`
  - `@elevenlabs/react`
  - Custom WebRTC (Sesame)
- **Language**: TypeScript 5

## 📜 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 🔒 Authentication

The app uses simple username/password authentication. Set your credentials in `.env.local`:

```env
AUTH_USERNAME=admin
AUTH_PASSWORD=your_secure_password
```

Session is stored in localStorage and persists across browser refreshes.

## 📱 Responsive Design

The UI is fully responsive with optimized layouts for:
- Desktop (full 3D scenes, hover effects)
- Tablet (adapted spacing)
- Mobile (touch-friendly, compact orbs)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is private and proprietary.

---

Built with ❤️ using Next.js and Voice AI

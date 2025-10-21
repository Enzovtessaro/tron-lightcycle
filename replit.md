# Light Cycle 3D Game

## Overview

A 3D third-person action game where players control a futuristic light cycle racing through a digital arena. Players leave persistent glowing trails that act as solid barriers, creating strategic gameplay where avoiding collisions with trails and arena boundaries is key to survival. The game features AI opponents, real-time 3D graphics using React Three Fiber, and an immersive neon-aesthetic Tron-like environment.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework Stack**
- **React 18** with TypeScript for component-based UI
- **Vite** as the build tool and development server
- **React Three Fiber** (@react-three/fiber) for 3D rendering using Three.js declaratively
- **React Three Drei** (@react-three/drei) for common 3D helpers and utilities
- **React Three Postprocessing** for visual effects and shader post-processing

**State Management**
- **Zustand** with subscribeWithSelector middleware for game state
- Multiple stores pattern:
  - `useGameStore` - manages game phase (ready/playing/ended), score, and high score
  - `useAudio` - manages audio playback and mute state
- State persisted to localStorage for high scores

**UI Component Library**
- **Radix UI** primitives for accessible, headless components
- **Tailwind CSS** for styling with custom design system
- **shadcn/ui** component patterns (button, card, dialog, etc.)
- Custom 3D game components (LightCycle, Trail, Arena, AI, Effects)

**3D Game Architecture**
- Canvas-based rendering with keyboard controls
- Component composition for game objects (cycles, trails, arena, effects)
- Physics and collision detection handled in game logic
- Real-time frame updates using React Three Fiber's useFrame hook

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript running on Node.js
- ESM module system (type: "module")
- Custom Vite middleware integration for development
- Production-ready with separate build outputs

**API Structure**
- RESTful endpoint foundation (routes registered in `server/routes.ts`)
- Storage abstraction layer with interface-based design
- Currently implements in-memory storage (`MemStorage`)
- Prepared for database integration via storage interface

**Development vs Production**
- Development: Vite dev server middleware with HMR
- Production: Static file serving from built assets
- Request logging middleware for API endpoints
- Error handling middleware

### Data Storage

**Current Implementation**
- In-memory storage (`MemStorage` class) for development
- User entity with id, username, password fields
- CRUD operations defined through `IStorage` interface

**Database Configuration**
- **Drizzle ORM** configured for PostgreSQL
- Schema defined in `shared/schema.ts` with Zod validation
- **Neon Serverless** (@neondatabase/serverless) as the Postgres driver
- Migration system configured (output to `./migrations` folder)
- Connection via `DATABASE_URL` environment variable

**Data Models**
- Users table with serial ID, unique username, password
- Schema validation using `drizzle-zod` for type-safe inserts
- Shared types between client and server via TypeScript inference

### External Dependencies

**3D Graphics & Game Engine**
- Three.js (via React Three Fiber) - WebGL rendering engine
- GLSL shader support via vite-plugin-glsl
- Support for 3D model formats: .gltf, .glb
- Audio format support: .mp3, .ogg, .wav

**Database & ORM**
- Neon Serverless Postgres - cloud PostgreSQL database
- Drizzle Kit - database migrations and schema management
- PostgreSQL dialect for SQL generation

**Build & Development Tools**
- Vite with React plugin and custom error overlay (@replit/vite-plugin-runtime-error-modal)
- ESBuild for server-side bundling
- TypeScript for type checking (noEmit mode)
- PostCSS with Tailwind CSS and Autoprefixer

**Session Management**
- connect-pg-simple - PostgreSQL session store (ready for integration)
- Express session middleware architecture prepared

**Key Libraries**
- TanStack Query (@tanstack/react-query) - server state management
- date-fns - date manipulation utilities
- clsx & tailwind-merge - conditional className utilities
- nanoid - unique ID generation
- Zod - runtime validation

**Asset Pipeline**
- Font loading via @fontsource/inter
- Texture and 3D model loading through Three.js loaders
- Custom Vite configuration for large assets (models, audio)
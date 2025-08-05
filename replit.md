# DSA Battle Royale: Real-Time Competitive Coding Combat

## Overview

DSA Battle Royale is a real-time multiplayer competitive coding platform that simulates battle mechanics through coding challenges. Players engage in 1v1 or team matches, solving Data Structures and Algorithms problems where correct submissions trigger "attacks" dealing damage to opponents, while incorrect answers reduce the player's health. The application features a complete gaming experience with matchmaking, real-time battles, leaderboards, and live chat functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React.js with TypeScript using Vite as the development server
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: WebSocket integration for live match updates and chat
- **Code Editor**: Monaco Editor for in-browser code editing experience
- **Authentication**: Integration with Replit's OpenID Connect authentication system

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL for scalable cloud database
- **Real-time Communication**: WebSocket server for live match synchronization
- **Session Management**: Express sessions with PostgreSQL store using connect-pg-simple
- **Code Execution**: Secure code evaluation service with timeout and memory limits
- **API Design**: RESTful API with WebSocket endpoints for real-time features

### Database Design
- **Users**: Profile management with ELO rating, win/loss statistics, and authentication data
- **Problems**: DSA problem repository with difficulty levels, test cases, and constraints
- **Matches**: Game state management including player health, status, and match metadata
- **Submissions**: Code submission tracking with execution results and damage calculations
- **Chat**: Real-time messaging system for match communication
- **Matchmaking Queue**: Player matching system based on difficulty and ELO ratings
- **Sessions**: Secure session storage for authentication persistence

### Real-time Systems
- **WebSocket Manager**: Handles client connections, room management, and message broadcasting
- **Match Synchronization**: Live updates for health changes, submissions, and game state
- **Battle Logic**: Real-time damage calculation and match progression
- **Live Chat**: Instant messaging during matches with system notifications

### Game Logic Services
- **Matchmaking Service**: Player pairing based on difficulty preference and skill level
- **Battle Logic Service**: Health management, damage calculation, and win condition evaluation
- **Code Evaluation Service**: Secure code execution with JavaScript and Python support
- **Problems Service**: Dynamic problem selection and difficulty management

### Security & Performance
- **Authentication**: Replit OpenID Connect integration with session-based authentication
- **Code Execution**: Sandboxed code evaluation with timeout and resource limits
- **Database Security**: Parameterized queries through Drizzle ORM
- **Real-time Optimization**: Efficient WebSocket connection management and message broadcasting

## External Dependencies

### Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and schema management
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Authentication & Authorization
- **Replit Authentication**: OpenID Connect integration for user authentication
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **Express Session**: Server-side session management with secure cookie handling

### Real-time Communication
- **WebSocket (ws)**: Native WebSocket implementation for real-time communication
- **Socket.IO Alternative**: Custom WebSocket implementation for match synchronization

### UI & Styling
- **shadcn/ui**: Pre-built React component library with Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent UI elements
- **Framer Motion**: Animation library for smooth UI transitions (referenced in requirements)

### Development & Build Tools
- **Vite**: Fast development server and build tool with HMR support
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundling for production builds
- **Replit Integration**: Development environment optimization with error overlays and cartographer

### Code Execution & Evaluation
- **VM Module**: Secure JavaScript code execution in isolated contexts
- **Custom Evaluation Engine**: Multi-language support for Python and JavaScript
- **Test Case Management**: Automated testing with hidden test cases and performance metrics
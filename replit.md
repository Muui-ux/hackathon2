# ImmuniTrack - Vaccination Tracking Application

## Overview

ImmuniTrack is a vaccination tracking application designed specifically for Kenyan mothers to manage their children's immunization schedules based on Kenya's Expanded Programme on Immunization (KEPI) guidelines. The application provides both free and premium tiers, with the premium tier offering advanced features like automated scheduling, SMS notifications, and multi-child management for a one-time fee of 50 KES.

The platform includes a community feature where mothers can connect, share experiences, and get support from other parents. The application is built as a full-stack web application with mobile-responsive design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern React features
- **Styling**: Tailwind CSS with Shadcn UI component library for consistent design system
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Date Handling**: date-fns library for date calculations and formatting
- **Design System**: Custom color palette with warm pastel colors (peach/beige backgrounds, coral/pink accents, mint green for health indicators)

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect for user authentication
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API endpoints with CORS enabled for cross-origin requests

### Database Schema Design
The database follows a relational model with the following key entities:
- **Users**: Stores user profiles with premium status tracking
- **Children**: Child profiles linked to parent users with birth details
- **Vaccinations**: Individual vaccination records with completion status
- **Community Posts**: Forum-style posts with categorization
- **Community Replies**: Threaded responses to community posts
- **Notification Settings**: User preferences for alerts and reminders
- **Sessions**: Authentication session storage

### Business Logic Architecture
- **KEPI Schedule Generator**: Automated vaccination schedule creation based on Kenya's immunization guidelines
- **Freemium Model**: Tiered feature access with single child limit for free users
- **Premium Features**: Multi-child support, automated scheduling, and notifications for paid users

### Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Security**: HTTP-only cookies, CSRF protection, and secure session configuration
- **User Roles**: Simple premium/free user distinction

## External Dependencies

### Payment Processing
- **Paystack**: Payment gateway for handling the 50 KES premium upgrade fee
- **Currency**: Kenyan Shillings (KES) with amount handling in kobo (smallest unit)

### Database Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migration and schema management tool

### Development Tools
- **Vite**: Frontend build tool and development server
- **ESBuild**: Backend bundling for production builds
- **TypeScript**: Type checking across the entire application stack

### UI Components
- **Radix UI**: Headless UI primitives for accessible components
- **Lucide React**: Icon library for consistent iconography
- **React Hook Form**: Form handling with validation
- **Zod**: Schema validation for data integrity

### Deployment & Development
- **Replit**: Primary development and hosting platform
- **Environment Variables**: Secure configuration management for API keys and database connections
- **CORS Configuration**: Cross-origin resource sharing for API access
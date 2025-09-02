# ImmuniTrack

A vaccination tracking application for Kenyan mothers that helps manage children's immunization schedules based on Kenya's Expanded Programme on Immunization (KEPI) guidelines.

## Features

### Free Features
- **Community Access**: Connect with other mothers across Kenya
- **KEPI Schedule**: View Kenya's official vaccination timeline
- **Manual Date Entry**: Record vaccination dates manually
- **Single Child Profile**: Track one child's vaccination history

### Premium Features (50 KES one-time)
- **Smart Notifications**: SMS and push reminders before appointments
- **Auto Date Generation**: Automatic scheduling based on birth date
- **Multiple Children**: Track all your children in one account
- **Priority Support**: Get help faster when you need it
- **Advanced Analytics**: Detailed vaccination progress tracking

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Shadcn UI components
- TanStack Query for data fetching
- Wouter for routing
- Date-fns for date handling

### Backend
- Node.js with Express
- PostgreSQL database with Drizzle ORM
- Replit Auth for authentication
- Paystack for payment processing
- CORS enabled for cross-origin requests

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Paystack account for payments

### Environment Variables
Create a `.env` file with the following variables:

```env
# Database
DATABASE_URL=your_postgresql_connection_string

# Authentication (provided by Replit)
SESSION_SECRET=your_session_secret
REPLIT_DOMAINS=your_replit_domains
REPL_ID=your_repl_id

# Paystack (for premium payments)
PAYSTACK_PUBLIC_KEY=your_paystack_public_key
PAYSTACK_SECRET_KEY=your_paystack_secret_key
VITE_PAYSTACK_PUBLIC_KEY=your_paystack_public_key

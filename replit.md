# CDEK Text Analysis Platform

## Overview

This is a web application for analyzing customer reviews and complaints for CDEK (a logistics company). The platform uses AI-powered text analysis to automatically categorize reviews by sentiment, extract topics and entities, and identify trends in customer feedback. Built with a modern tech stack including React, Express, OpenAI API, and PostgreSQL, the application provides an intuitive dashboard for business users to monitor customer satisfaction and identify operational issues.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system following CDEK brand guidelines
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Design System**: Custom color palette based on CDEK corporate identity (#3C58E8 primary blue)

### Backend Architecture
- **Runtime**: Node.js with Express framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with JSON responses
- **Data Validation**: Zod for request/response schema validation
- **Storage Interface**: Abstract storage layer with in-memory implementation for development

### Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Connection**: Neon Database serverless PostgreSQL
- **Tables**: Users, reviews, and analyses with proper foreign key relationships

### Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not yet implemented
- **Planned**: Session-based authentication with PostgreSQL session store
- **User Management**: Username/password authentication system prepared

### AI Text Analysis Pipeline
- **Primary AI Service**: OpenAI GPT-4o-mini for comprehensive text analysis
- **Analysis Features**:
  - Sentiment classification (positive/negative/neutral)
  - Topic categorization (delivery, PVZ, staff, packaging, app, rates, tracking)
  - Named entity recognition (locations, staff names, PVZ identifiers)
  - Sarcasm detection scoring
  - Confidence scoring for analysis reliability
- **Processing**: Batch analysis with controlled concurrency and error handling

### Data Flow and Processing
- **Upload Interface**: Supports both text input and file upload (CSV/TXT)
- **Analysis Pipeline**: Reviews → Storage → OpenAI Analysis → Results Storage → Dashboard
- **Real-time Updates**: Analysis results immediately available in dashboard
- **Error Handling**: Comprehensive error catching with user-friendly feedback

### UI/UX Design System
- **Brand Alignment**: Follows CDEK corporate design guidelines
- **Typography**: Inter font family for modern, readable interface
- **Component System**: Reusable components with consistent spacing and styling
- **Responsive Design**: Mobile-first approach with proper breakpoints
- **Accessibility**: Focus states, ARIA labels, and keyboard navigation support

## External Dependencies

### AI and Machine Learning
- **OpenAI API**: Core text analysis service using GPT-4o-mini model
- **Analysis Capabilities**: Sentiment analysis, topic classification, entity extraction, sarcasm detection

### Database and Storage
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations and migrations
- **Connection Management**: Automatic connection pooling and error recovery

### UI and Component Libraries
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide React**: Consistent icon library for interface elements

### Development and Build Tools
- **Vite**: Fast development server and optimized production builds
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundling for production deployment

### Third-party Services
- **Google Fonts**: Inter and Open Sans font families for typography
- **Replit Integration**: Development environment optimization and error handling
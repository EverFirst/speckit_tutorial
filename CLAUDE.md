# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with Turbopack at http://localhost:3000
- `npm run build` - Build the application for production with Turbopack
- `npm start` - Start the production server

## Project Structure

This is a Next.js 15 application using the App Router pattern with TypeScript. The project follows the standard Next.js App Router conventions:

- `app/` - Contains all application routes and components using App Router
- `app/layout.tsx` - Root layout component with Geist font configuration
- `app/page.tsx` - Home page component with default Next.js starter content
- `app/globals.css` - Global styles
- `public/` - Static assets (images, icons)

## TypeScript Configuration

- Uses TypeScript 5 with strict mode enabled
- Path alias configured: `@/*` maps to `./*`
- Next.js TypeScript plugin enabled for enhanced development experience
- Targets ES2017 with modern module resolution

## Key Technologies

- **Next.js 15** with App Router
- **React 19**
- **TypeScript 5**
- **Turbopack** for development and build (enabled via --turbopack flag)
- **Geist font family** for typography

## Notes

- No testing framework is currently configured
- No linting tools (ESLint, Prettier) are set up
- This appears to be a fresh Next.js project created with create-next-app

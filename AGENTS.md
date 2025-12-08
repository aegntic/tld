# AGENTS.md - TLD.EXPRESS Development Guidelines

## Build/Lint/Test Commands

### Build Commands
- `npm run build` - Build production bundle with Next.js
- `npm run dev` - Start development server on localhost:3000

### Linting & Type Checking
- `npm run lint` - Run ESLint with Next.js config
- TypeScript strict mode enabled - run `npx tsc --noEmit` for type checking

### Testing
- No test framework currently configured
- For single test runs: No specific command available yet

## Code Style Guidelines

### Imports
- Use ES6 imports: `import React from 'react'`
- Absolute imports with `@/` alias: `import { flipScoreCalculator } from '@/lib/flipscore'`
- Group imports: React/React hooks first, then external libraries, then internal modules

### Formatting
- 2-space indentation
- Single quotes for strings
- Semicolons required
- Trailing commas in multi-line objects/arrays

### Types & Interfaces
- Use TypeScript interfaces for data structures
- Strict typing enabled - avoid `any` type
- PascalCase for interfaces: `interface DomainAnalysisProps`
- Optional properties with `?`: `onAnalyze?: (result: FlipScoreResult) => void`

### Naming Conventions
- **Variables/Functions:** camelCase (`domainName`, `calculateFlipScore`)
- **Components:** PascalCase (`DomainAnalysis`, `FlipScoreResult`)
- **Interfaces:** PascalCase (`DomainFactors`, `AnalysisResult`)
- **Constants:** UPPER_CASE (`PREMIUM_EXTENSIONS`)
- **Files:** PascalCase for components, camelCase for utilities

### Error Handling
- Use try-catch blocks for async operations
- Provide meaningful error messages
- Handle errors gracefully with user feedback
- Use proper TypeScript error types

### React Components
- Functional components with hooks
- 'use client' directive for client-side components
- Props interfaces for type safety
- Destructure props in function parameters

### Styling
- Tailwind CSS for utility classes
- Custom gradients and animations with Framer Motion
- Consistent color scheme (cyan/teal theme)
- Responsive design patterns

### File Structure
- `/src/app/` - Next.js app router pages and API routes
- `/src/components/` - Reusable React components
- `/src/lib/` - Utility functions and business logic
- `/src/styles/` - Global styles and CSS
# UI Career Hub - University of Ibadan

A fullstack job discovery and management platform for University of Ibadan alumni and students.

## ðŸš€ Quick Start

\`\`\`bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# Start development server
npm run dev

# Run Storybook (in another terminal)
npm run storybook
\`\`\`

## ðŸ“ Project Structure

- \`app/\` - Next.js App Router pages and API routes
- \`components/\` - React components (UI, forms, jobs, layout)
- \`lib/\` - Utilities, API client, auth config, database
- \`hooks/\` - Custom React hooks
- \`stores/\` - Zustand state management
- \`types/\` - TypeScript type definitions
- \`prisma/\` - Database schema and migrations
- \`stories/\` - Storybook component stories

## ðŸ› ï¸ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS v4
- **UI**: shadcn/ui, Framer Motion, Lucide React
- **State**: Zustand, TanStack Query
- **Forms**: React Hook Form, Zod, Hookform Resolvers
- **Backend**: Next.js API Routes, Prisma, PostgreSQL
- **Auth**: NextAuth.js
- **Testing**: Storybook

## ðŸ“ Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run start\` - Start production server
- \`npm run lint\` - Run ESLint
- \`npm run format\` - Format code with Prettier
- \`npm run storybook\` - Start Storybook

## ðŸ‘¥ User Roles

- **Students**: Browse and apply for jobs
- **Alumni**: Post jobs and manage applications (employer functionality)
- **Admin**: Full system access

## ðŸ“š Documentation

See [EXECUTION_PLAN.md](./EXECUTION_PLAN.md) for detailed project documentation.

## ðŸ” Environment Variables

See \`.env.example\` for required environment variables.


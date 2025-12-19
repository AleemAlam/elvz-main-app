# elvz-main-app Development Rules

This document outlines the development rules, folder structure, and coding standards for the elvz-main-app project.

---

## Table of Contents

- [Rendering Strategy](#rendering-strategy)
- [Folder Structure](#folder-structure)
- [Data Fetching Rules](#data-fetching-rules)
- [Component Design Rules](#component-design-rules)
- [TypeScript Rules](#typescript-rules)
- [ESLint Rules](#eslint-rules)
- [Styling Rules](#styling-rules)
- [State Management](#state-management)
- [Error Handling](#error-handling)
- [Naming Conventions](#naming-conventions)
- [Absolute No-Gos](#absolute-no-gos)

---

## Rendering Strategy

### Server-First Architecture

| Rule                         | Description                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| Default to Server Components | Every component is a Server Component by default                                                     |
| Use `"use client"` only for  | Browser-only APIs, event handlers, local UI state, animations                                        |
| Prefer SSR over CSR          | Use Server-Side Rendering for authenticated pages, SEO-critical pages, and data-heavy dashboards     |
| Streaming & Suspense         | Use `<Suspense />` boundaries aggressively. Stream large pages instead of blocking the entire render |

---

## Folder Structure

```
elvz-main-app/
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── (auth)/                    # Auth route group
│   │   │   ├── login/
│   │   │   │   ├── page.tsx           # Page component
│   │   │   │   ├── loading.tsx        # Loading state (REQUIRED)
│   │   │   │   └── error.tsx          # Error boundary (REQUIRED)
│   │   │   └── register/
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── error.tsx
│   │   │   ├── components/            # Route-specific components
│   │   │   ├── hooks/                 # Route-specific hooks
│   │   │   └── services/              # Route-specific services
│   │   ├── api/                       # API Routes
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/                    # Shared UI components
│   │   ├── ui/                        # Base UI primitives (shadcn/ui)
│   │   ├── common/                    # Common composed components
│   │   └── providers/                 # Context providers
│   ├── hooks/                         # Shared hooks
│   ├── lib/                           # Utilities & helpers
│   │   ├── utils.ts                   # General utilities (cn, etc.)
│   │   ├── firebase.ts                # Firebase configuration
│   │   ├── query-client.ts            # React Query client
│   │   └── validations/               # Zod schemas
│   ├── services/                      # API services & data access
│   └── types/                         # Shared TypeScript types
├── public/
├── .husky/
├── tailwind.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── .prettierrc
└── package.json
```

### Folder Rules

| Rule                 | Description                                                      |
| -------------------- | ---------------------------------------------------------------- |
| Route-specific logic | Stays inside the route folder (e.g., `dashboard/components/`)    |
| Shared components    | Go in `src/components/`                                          |
| Shared logic         | Goes in `src/lib/` or `src/services/`                            |
| Route files required | Every route MUST have `page.tsx`, `loading.tsx`, and `error.tsx` |

---

## Data Fetching Rules

### Server Component (Default)

```tsx
// ✅ Correct: Fetch data in Server Components
async function DashboardPage() {
  const data = await fetchDashboardData()
  return <DashboardView data={data} />
}
```

### Client Component (React Query Only)

```tsx
'use client'

// ✅ Correct: React Query for client-side data
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
})
```

### When to Use Each

| Data Type                | Where to Fetch   |
| ------------------------ | ---------------- |
| Initial page load        | Server Component |
| Mutations                | React Query      |
| Live updates             | React Query      |
| Polling                  | React Query      |
| Client-only interactions | React Query      |

### ❌ Never Do

```tsx
// ❌ WRONG: useEffect for data fetching
useEffect(() => {
  fetch('/api/data')
    .then((res) => res.json())
    .then(setData)
}, [])

// ❌ WRONG: Raw fetch in client components
const data = await fetch('/api/data')
```

---

## Component Design Rules

| Rule                     | Limit                                                                            |
| ------------------------ | -------------------------------------------------------------------------------- |
| Component size limit     | ❌ No component > 500 lines. Soft limit: 300 lines                               |
| Single responsibility    | If a component fetches data, manages state, AND renders UI → it's doing too much |
| No business logic in JSX | Logic goes into `hooks/`, `services/`, or `lib/`                                 |

### Component Split Pattern

```
MyFeature/
├── index.tsx              # Container (data fetching, state)
├── MyFeatureView.tsx      # View (pure presentation)
├── useMyFeature.ts        # Hook (business logic)
└── my-feature.utils.ts    # Utils (helper functions)
```

---

## TypeScript Rules

### Non-Negotiable Settings

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

| Rule               | Enforcement                                        |
| ------------------ | -------------------------------------------------- |
| Strict Mode        | Always enabled                                     |
| No `any`           | Requires a comment explaining why (reviewed in PR) |
| Shared API Types   | Backend response types must be reused on frontend  |
| Runtime Validation | Use Zod for all API inputs/outputs                 |

### Type Location

- Shared types → `src/types/`
- Component-specific types → Same file as component
- API response types → `src/types/api/`

---

## ESLint Rules

Current ESLint configuration enforces:

```javascript
{
  rules: {
    "no-unused-vars": "error",
    "no-console": ["error", { allow: ["warn", "error"] }],
    "react-hooks/rules-of-hooks": "error",
    "import/order": ["error", {
      groups: ["builtin", "external", "internal", "parent", "sibling"]
    }]
  }
}
```

### Import Order

Imports must be ordered:

1. Built-in modules (`fs`, `path`)
2. External packages (`react`, `next`)
3. Internal modules (`@/components`, `@/lib`)
4. Parent imports (`../`)
5. Sibling imports (`./`)

### Console Usage

```tsx
// ❌ WRONG
console.log('debug info')

// ✅ CORRECT
console.warn('Warning message')
console.error('Error message')
```

---

## Styling Rules

| Approach      | Usage                      |
| ------------- | -------------------------- |
| Tailwind CSS  | Primary styling method     |
| CSS Modules   | For complex, scoped styles |
| Inline Styles | Only for dynamic values    |

### Design Tokens

All design values must come from `tailwind.config.ts`:

- ❌ No hardcoded colors: `text-[#ff0000]`
- ✅ Use design tokens: `text-red-500`

### Utility Function

Use the `cn()` utility for conditional classes:

```tsx
import { cn } from '@/lib/utils'

;<div
  className={cn(
    'base-class',
    isActive && 'active-class',
    variant === 'primary' && 'primary-class'
  )}
/>
```

---

## State Management

### Priority Order

| Priority | Type                       | Use Case                                         |
| -------- | -------------------------- | ------------------------------------------------ |
| 1st      | Server State               | Data from API/database (default)                 |
| 2nd      | URL State                  | Filters, pagination, search params               |
| 3rd      | React Query Cache          | Client-side data caching                         |
| 4th      | Global State (Last Resort) | Cross-page UI state, auth session, feature flags |

> **Note:** Avoid global state by default. Most "state" problems are solved by server state or URL state.

---

## Error Handling

### Route-Level (Required)

Every route must have:

- `error.tsx` - Error boundary
- `loading.tsx` - Loading state

### API Error Structure

```typescript
type ApiError = {
  code: string
  message: string
  details?: Record<string, unknown>
}
```

### Rules

- ❌ Never swallow errors
- ✅ All errors must be logged
- ✅ All errors must be handled appropriately

---

## Naming Conventions

| Type             | Convention           | Example           |
| ---------------- | -------------------- | ----------------- |
| Components       | PascalCase           | `UserProfile.tsx` |
| Hooks            | useSomething         | `useAuth.ts`      |
| Files            | kebab-case           | `user-service.ts` |
| Constants        | SCREAMING_SNAKE_CASE | `API_BASE_URL`    |
| Types/Interfaces | PascalCase           | `UserProfile`     |

---

## Absolute No-Gos 🚫

| ❌ Don't                                      | ✅ Do Instead                                     |
| --------------------------------------------- | ------------------------------------------------- |
| Fetching in `useEffect` without justification | Fetch in Server Components or use React Query     |
| Huge monolithic components (>500 lines)       | Split into Container/View/Hooks/Utils             |
| Uncontrolled global state                     | Use server state, URL state, or React Query cache |
| Ignoring TypeScript errors                    | Fix all errors before committing                  |
| Disabling ESLint rules without explanation    | Document why a rule is disabled                   |
| Using `any` without comment                   | Add explicit type or comment explaining why       |
| Hardcoded magic numbers/colors                | Use design tokens from Tailwind config            |
| Direct commits to main                        | Create PR for review                              |

---

## Pre-commit Hooks

Husky + lint-staged runs on every commit:

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{js,jsx,json,md,css}": ["prettier --write"]
  }
}
```

Commits will **fail** if:

- Lint errors exist
- TypeScript errors exist
- Prettier formatting issues exist

---

## Quick Reference

### Creating a New Route

```bash
# 1. Create route folder
mkdir -p src/app/my-route

# 2. Create required files
touch src/app/my-route/page.tsx
touch src/app/my-route/loading.tsx
touch src/app/my-route/error.tsx

# 3. (Optional) Create route-specific folders
mkdir -p src/app/my-route/{components,hooks,services}
```

### Adding a New Shared Component

```bash
# For UI primitives (shadcn/ui style)
touch src/components/ui/button.tsx

# For composed components
touch src/components/common/user-avatar.tsx
```

### Adding a New Hook

```bash
# Shared hook
touch src/hooks/use-auth.ts

# Route-specific hook
touch src/app/dashboard/hooks/use-dashboard-data.ts
```

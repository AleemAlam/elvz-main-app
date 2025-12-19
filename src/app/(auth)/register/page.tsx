import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Register - Elvz',
  description: 'Create your Elvz account',
}

/**
 * Register page - Server Component
 * Uses Firebase Google Sign-In for authentication
 */
export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md space-y-8 px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Create an account
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Get started with Elvz today
          </p>
        </div>
        {/* Registration form/button will be added here */}
        <div className="mt-8">
          <p className="text-center text-sm text-gray-500">
            Registration functionality coming soon
          </p>
        </div>
      </div>
    </div>
  )
}

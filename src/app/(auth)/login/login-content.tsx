'use client'

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { GoogleSignInButton } from '@/components/common/google-sign-in-button'

/**
 * Login page content - Client Component using shadcn/ui Card
 * Theme-aware styling
 */
export function LoginContent() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold">
            elvz<span className="text-blue-500">.ai</span>
          </CardTitle>
          <CardDescription className="text-base">
            Your AI Elves, Ready to Work
          </CardDescription>
        </CardHeader>

        <CardContent>
          <GoogleSignInButton className="w-full" />
        </CardContent>

        <CardFooter>
          <p className="w-full text-center text-xs text-muted-foreground">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Bus, Lock, Mail, User as UserIcon, Loader2 } from "lucide-react"
import { login, signup } from "@/app/actions/auth"
import { toast } from "sonner"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    
    const formData = new FormData(e.currentTarget)
    
    try {
      if (isSignUp) {
        await signup(formData)
      } else {
        await login(formData)
      }
    } catch (error: any) {
      toast.error(error.message)
      setIsLoading(false) // Only reset on error since success redirects
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <Bus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            StreamlineBus
          </h1>
          <p className="text-neutral-500 mt-2">Agency Admin Portal</p>
        </div>

        <Card className="border-neutral-200 shadow-xl shadow-neutral-200/50 dark:border-neutral-800 dark:shadow-none">
          <CardHeader>
            <CardTitle>{isSignUp ? "Create an account" : "Sign in"}</CardTitle>
            <CardDescription>
              {isSignUp ? "Register your agency administrator account." : "Enter your email and password to access the dashboard."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
                    <Input 
                      id="name"
                      name="name"
                      type="text" 
                      className="pl-9" 
                      placeholder="Admin Name"
                      required 
                    />
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
                  <Input 
                    id="email" 
                    name="email"
                    type="email" 
                    className="pl-9" 
                    placeholder="agency@streamlinebus.com"
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {!isSignUp && <a href="#" className="text-xs text-blue-600 hover:underline">Forgot password?</a>}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
                  <Input 
                    id="password" 
                    name="password"
                    type="password" 
                    className="pl-9" 
                    placeholder="••••••••"
                    required 
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSignUp ? "Register Account" : "Sign in"}
              </Button>
            </form>
            
            <div className="mt-4 text-center text-sm">
              <span className="text-neutral-500">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}
              </span>
              <button 
                type="button" 
                onClick={() => setIsSignUp(!isSignUp)}
                className="ml-1 text-blue-600 hover:underline font-medium"
              >
                {isSignUp ? "Sign in" : "Sign up"}
              </button>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-neutral-100 dark:border-neutral-800 pt-4">
            <p className="text-xs text-neutral-500 text-center">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

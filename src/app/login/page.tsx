'use client';
import { useAuth, useUser } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  const auth = useAuth();
  const { user, loading } = useUser();
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  const handleSignIn = async () => {
    if (auth) {
      try {
        await signInAnonymously(auth);
        router.replace('/');
      } catch (e: any) {
        console.error("Anonymous Sign-In Failed:", e);
        setError("Sign-in failed. Please check your connection and Firebase setup.");
      }
    } else {
        setError("Firebase is not initialized. Please check your configuration.");
    }
  };
  
  if (loading || user) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p>Loading...</p>
        </div>
      );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gray-100 dark:bg-gray-900">
       <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <Logo className="h-12 w-12" />
            </div>
          <CardTitle className="text-2xl">SiteGuard AI</CardTitle>
          <CardDescription>
            Sign in to access the safety monitoring dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Button onClick={handleSignIn} className="w-full">
            Sign In As Admin
          </Button>
           {error && <p className="text-sm text-center text-red-500">{error}</p>}
        </CardContent>
      </Card>
    </main>
  );
}

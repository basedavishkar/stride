
"use client";

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@/components/ui/BrandMark';

export default function SignInPage() {
  const [supabase] = useState(() => createClient());
  const router = useRouter();
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setIsConfigured(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        router.push('/simulator');
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, router]);

  if (!isConfigured) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0c14] text-white p-4">
        <BrandMark />
        <div className="mt-8 max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Setup Required</h1>
          <p className="text-white/60">
            To enable cloud sync and authentication, you need to connect a Supabase project.
          </p>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-left text-sm font-mono text-white/80">
            NEXT_PUBLIC_SUPABASE_URL=...<br />
            NEXT_PUBLIC_SUPABASE_ANON_KEY=...
          </div>
          <p className="text-xs text-white/40">
            Add these to your .env.local file. For now, the app works in <strong>Offline Mode</strong>.
          </p>
          <button
            onClick={() => router.push('/simulator')}
            className="text-[#f6c65b] hover:underline"
          >
            Continue to Simulator &rarr;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0c14] text-white p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex justify-center">
          <BrandMark />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 shadow-2xl backdrop-blur-xl">
          <h2 className="mb-6 text-center text-xl font-bold">Sign in to Stride</h2>
          <Auth
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: '#f6c65b',
                    brandAccent: '#e0b350',
                    inputText: 'white',
                    inputBackground: 'rgba(255,255,255,0.05)',
                    inputBorder: 'rgba(255,255,255,0.1)',
                  }
                }
              },
              className: {
                button: 'rounded-xl font-bold',
                input: 'rounded-xl',
              }
            }}
            providers={['google', 'github']}
            theme="dark"
            redirectTo={`${typeof window !== 'undefined' ? window.location.origin : ''}/simulator`}
          />
        </div>
      </div>
    </div>
  );
}

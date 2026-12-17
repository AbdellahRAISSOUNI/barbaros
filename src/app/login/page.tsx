'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { AuthFrame, Segmented, fieldWrap, fieldRow, fieldLabel, fieldInput, primaryBtn, primaryBg } from '@/components/site/auth';

// Define validation schema with Zod
const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, { message: 'Email/Phone is required' }),
  password: z
    .string()
    .min(1, { message: 'Password is required' })
    .min(6, { message: 'Password must be at least 6 characters' }),
  userType: z.enum(['admin', 'client']),
  rememberMe: z.boolean().optional(),
}).refine((data) => {
  if (data.userType === 'admin') {
    // For admin/barber, accept either email OR phone number format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[0-9\s\-()]{7,}$/;
    return emailRegex.test(data.identifier) || phoneRegex.test(data.identifier);
  } else {
    // For client, validate phone number format
    const phoneRegex = /^\+?[0-9\s\-()]{7,}$/;
    return phoneRegex.test(data.identifier);
  }
}, {
  message: "Please enter a valid email or phone number (for admin/barber) or phone number (for client)",
  path: ['identifier'],
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
    setValue,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
      userType: 'client',
      rememberMe: false,
    },
  });

  const userType = watch('userType');

  // Re-validate identifier when user type changes
  const handleUserTypeChange = (newUserType: 'admin' | 'client') => {
    setTimeout(() => {
      trigger('identifier');
    }, 100);
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await signIn('credentials', {
        redirect: false,
        identifier: data.identifier,
        password: data.password,
        userType: data.userType,
      });
      
      if (result?.error) {
        setError('Invalid credentials');
        setIsLoading(false);
        return;
      }
      
      // Get the session to determine the correct redirect
      const sessionResponse = await fetch('/api/auth/session');
      const sessionData = await sessionResponse.json();
      
      if (data.userType === 'admin') {
        // Redirect based on actual role from session
        if (sessionData?.user?.role === 'barber') {
          router.push('/barber');
        } else {
          router.push('/admin');
        }
      } else {
        router.push('/client');
      }
      router.refresh();
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <AuthFrame title="Welcome" accent="back." lede="Sign in to see your carnet, your next sitting and what you have earned." aside={{ k: 'members with a carnet', v: '1,284' }}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Segmented
          value={userType}
          onChange={(v) => { setValue('userType', v); handleUserTypeChange(v); }}
          options={[{ v: 'client', l: 'Member' }, { v: 'admin', l: 'Barber or owner' }]}
        />

        {error && (
          <div role="alert" className="rounded-[14px] bg-[#F4E3E3] px-4 py-3 text-[14px] text-[#6C1C28]">{error === 'Invalid credentials' ? 'That number and password don’t match. Check both and try again.' : error}</div>
        )}

        <div className={fieldWrap}>
          <label className={fieldRow}>
            <span className={fieldLabel}>{userType === 'admin' ? 'Email or phone number' : 'Phone number'}</span>
            <input
              type={userType === 'admin' ? 'text' : 'tel'}
              autoComplete={userType === 'admin' ? 'email' : 'tel'}
              placeholder={userType === 'admin' ? 'you@barbaros.ma' : '+212 6 00 00 00 00'}
              className={fieldInput}
              aria-invalid={!!errors.identifier}
              {...register('identifier')}
            />
          </label>
          <div className="mx-4 h-px bg-black/[.08]" />
          <label className={fieldRow}>
            <span className={fieldLabel}>Password</span>
            <span className="flex items-center">
              <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" className={fieldInput} aria-invalid={!!errors.password} {...register('password')} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="ml-2 shrink-0 text-[13px] font-medium" style={{ color: '#1B3B36' }} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>
        </div>
        {(errors.identifier || errors.password) && (
          <p className="-mt-2 px-1 text-[13px] text-[#8B2635]">{errors.identifier?.message || errors.password?.message}</p>
        )}

        <label className="flex items-center gap-2.5 px-1 text-[15px]">
          <input type="checkbox" className="h-[18px] w-[18px] rounded-[5px] accent-[#1B3B36]" {...register('rememberMe')} />
          Keep me signed in
        </label>

        <button type="submit" disabled={isLoading} className={primaryBtn} style={primaryBg}>
          {isLoading ? <><Loader2 size={18} className="animate-spin" /> Signing in</> : 'Sign in'}
        </button>

        <p className="text-center text-[15px] text-[#6E6E73]">
          New to Barbaros? <Link href="/register" className="font-medium" style={{ color: '#1B3B36' }}>Get a carnet</Link>
        </p>
      </form>
    </AuthFrame>
  );
}

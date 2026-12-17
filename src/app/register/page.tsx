'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { signIn } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import { AuthFrame, fieldWrap, fieldRow, fieldLabel, fieldInput, primaryBtn, primaryBg } from '@/components/site/auth';

// Define validation schema with Zod
const registerSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  phoneNumber: z
    .string()
    .min(1, { message: 'Phone number is required' })
    .regex(/^\+?[0-9\s\-()]{7,}$/, { message: 'Must be a valid phone number' }),
  password: z
    .string()
    .min(1, { message: 'Password is required' })
    .min(8, { message: 'Password must be at least 8 characters' }),
  confirmPassword: z.string().min(1, { message: 'Confirm your password' }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Register the client
      const response = await axios.post('/api/register', {
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        password: data.password,
      });
      
      if (response.data.success) {
        setSuccess('Registration successful! Signing you in...');
        
        // Sign in the user
        const result = await signIn('credentials', {
          redirect: false,
          identifier: data.phoneNumber,
          password: data.password,
          userType: 'client',
        });
        
        if (result?.error) {
          setError('Registration successful but failed to sign in. Please try logging in.');
          setIsLoading(false);
          return;
        }
        
        // Redirect to client dashboard
        router.push('/client');
      } else {
        setError(response.data.message || 'Registration failed');
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || 'An unexpected error occurred');
      setIsLoading(false);
    }
  };

  return (
    <AuthFrame title="Get your" accent="carnet." lede="It takes a minute. Your barber scans it at the chair, and every tenth sitting is on the house." aside={{ k: 'stamps to a free cut', v: '10' }}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {error && <div role="alert" className="rounded-[14px] bg-[#F4E3E3] px-4 py-3 text-[14px] text-[#6C1C28]">{error}</div>}
        {success && <div role="status" className="rounded-[14px] bg-[#E6F0EC] px-4 py-3 text-[14px] text-[#1B3B36]">{success}</div>}

        <div className={fieldWrap}>
          <div className="grid grid-cols-2">
            <label className={fieldRow}>
              <span className={fieldLabel}>First name</span>
              <input autoComplete="given-name" placeholder="Yassine" className={fieldInput} aria-invalid={!!errors.firstName} {...register('firstName')} />
            </label>
            <label className={`${fieldRow} border-l border-black/[.08]`}>
              <span className={fieldLabel}>Last name</span>
              <input autoComplete="family-name" placeholder="Amrani" className={fieldInput} aria-invalid={!!errors.lastName} {...register('lastName')} />
            </label>
          </div>
          <div className="mx-4 h-px bg-black/[.08]" />
          <label className={fieldRow}>
            <span className={fieldLabel}>Phone number</span>
            <input type="tel" autoComplete="tel" placeholder="+212 6 00 00 00 00" className={fieldInput} aria-invalid={!!errors.phoneNumber} {...register('phoneNumber')} />
          </label>
        </div>

        <div className={fieldWrap}>
          <label className={fieldRow}>
            <span className={fieldLabel}>Password</span>
            <span className="flex items-center">
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" className={fieldInput} aria-invalid={!!errors.password} {...register('password')} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="ml-2 shrink-0 text-[13px] font-medium" style={{ color: '#1B3B36' }}>{showPassword ? 'Hide' : 'Show'}</button>
            </span>
          </label>
          <div className="mx-4 h-px bg-black/[.08]" />
          <label className={fieldRow}>
            <span className={fieldLabel}>Confirm password</span>
            <span className="flex items-center">
              <input type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Type it again" className={fieldInput} aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="ml-2 shrink-0 text-[13px] font-medium" style={{ color: '#1B3B36' }}>{showConfirmPassword ? 'Hide' : 'Show'}</button>
            </span>
          </label>
        </div>
        {Object.values(errors)[0] && <p className="-mt-2 px-1 text-[13px] text-[#8B2635]">{Object.values(errors)[0]?.message as string}</p>}

        <button type="submit" disabled={isLoading} className={primaryBtn} style={primaryBg}>
          {isLoading ? <><Loader2 size={18} className="animate-spin" /> Creating your carnet</> : 'Create my carnet'}
        </button>
        <p className="text-center text-[15px] text-[#6E6E73]">
          Already a member? <Link href="/login" className="font-medium" style={{ color: '#1B3B36' }}>Sign in</Link>
        </p>
      </form>
    </AuthFrame>
  );
}

import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { CheckCircle2, ChevronLeft } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Invalid email address'),
});

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    // Simulated
    await new Promise(r => setTimeout(r, 1000));
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50 font-sans">
      <div className="w-full max-w-md text-center">
        {!isSubmitted ? (
          <>
            <div className="mb-8 flex flex-col items-center">
              <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center text-white font-bold text-2xl rotate-12 mb-4">
                A
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Reset your password</h2>
              <p className="text-slate-500 mt-2">Enter your work email and we'll send you a link.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
              <Input 
                label="Work email"
                type="email"
                placeholder="john@company.com"
                {...register('email')}
                error={errors.email}
              />
              <Button type="submit" className="w-full py-2.5" loading={isSubmitting}>
                Send reset link
              </Button>
            </form>
          </>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center">
                <CheckCircle2 size={32} />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Check your email</h2>
              <p className="text-slate-500 mt-2">If that email exists, you'll receive a reset link shortly.</p>
            </div>
          </div>
        )}

        <div className="mt-8 pt-8 border-t border-slate-200">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-accent transition-colors">
            <ChevronLeft size={16} />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

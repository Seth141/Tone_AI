'use client';

import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';

const EASE = [0.22, 1, 0.36, 1] as const;

const schema = z.object({
  name:  z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
});

type FormData = z.infer<typeof schema>;

const inputBase: React.CSSProperties = {
  width:           '100%',
  height:          48,
  padding:         '0 16px',
  borderRadius:    12,
  background:      'var(--cream-100)',
  border:          '1px solid var(--border)',
  color:           'var(--foreground)',
  fontSize:        14,
  outline:         'none',
  transition:      'border-color 0.15s',
};

export function AccountStep() {
  const { setAccount, nextStep, prevStep, name, email } = useOnboardingStore();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver:      zodResolver(schema),
    defaultValues: { name, email },
  });

  const onSubmit = (data: FormData) => {
    setAccount(data.name, data.email);
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: EASE, duration: 0.4 }}
        className="space-y-1"
      >
        <DotText as="h2" size="2xl" className="text-ink-900">Create account</DotText>
        <p className="text-ink-500 text-sm">Almost there. Let&apos;s make it official.</p>
      </motion.div>

      <div className="space-y-4">
        {/* Name */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, ease: EASE }}
        >
          <DotText size="xs" as="span" className="text-ink-400 block mb-1.5 uppercase tracking-widest">
            Name
          </DotText>
          <input
            id="name"
            type="text"
            {...register('name')}
            style={inputBase}
            placeholder="Your name"
            className="placeholder:text-ink-300 focus:border-ink-500"
          />
          {errors.name && (
            <p className="text-xs mt-1" style={{ color: 'var(--energy-red)' }}>
              {errors.name.message}
            </p>
          )}
        </motion.div>

        {/* Email */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, ease: EASE }}
        >
          <DotText size="xs" as="span" className="text-ink-400 block mb-1.5 uppercase tracking-widest">
            Email
          </DotText>
          <input
            id="email"
            type="email"
            {...register('email')}
            style={inputBase}
            placeholder="you@example.com"
            className="placeholder:text-ink-300 focus:border-ink-500"
          />
          {errors.email && (
            <p className="text-xs mt-1" style={{ color: 'var(--energy-red)' }}>
              {errors.email.message}
            </p>
          )}
        </motion.div>
      </div>

      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <Button type="button" variant="ghost"   onClick={prevStep} className="flex-1" sandOnClick={false}>Back</Button>
        <Button type="submit" variant="primary"                    className="flex-1">Continue</Button>
      </motion.div>
    </form>
  );
}

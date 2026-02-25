import { redirect } from 'next/navigation';
/**
 * Root page — always start at onboarding.
 */

export default async function Home() {
  redirect('/onboarding');
}

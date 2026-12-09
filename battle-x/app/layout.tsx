import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'BATTLE X — Drop In. Fight On.', description: 'An original battle royale game prototype.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

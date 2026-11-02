import type { Metadata } from 'next';
import './globals.css';
import { AdminNav } from './components/admin-nav';

export const metadata: Metadata = {
    title: 'SHYNNE Admin | Clinical Operations & AI Training Hub',
    description: 'Ground-truth annotation, dataset orchestration, and trainee link management for SHYNNE AI.',
};

export default function AdminRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-[#181312] text-[#f8f1e8] antialiased">
                <AdminNav />
                <main>{children}</main>
            </body>
        </html>
    );
}


import type { Metadata } from 'next';
import { Geist, Geist_Mono, Noto_Serif_Georgian } from 'next/font/google';
import './globals.css';
import { AdminSidebarAndHeader } from './components/admin-nav';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

const notoSerifGeorgian = Noto_Serif_Georgian({
    variable: '--font-serif',
    subsets: ['latin', 'georgian'],
    weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
    title: 'SHYNNE Admin | Clinical Operations & AI Training Hub',
    description: 'Ground-truth annotation, dataset orchestration, and trainee link management for SHYNNE AI.',
    icons: {
        icon: '/favicon.ico',
        apple: '/images/shynne-icon.png',
    },
};

export default function AdminRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} ${notoSerifGeorgian.variable}`}
        >
            <body className="min-h-screen bg-[#FAF8F5] text-[#1C1614] font-sans antialiased">
                <AdminSidebarAndHeader>
                    {children}
                </AdminSidebarAndHeader>
            </body>
        </html>
    );
}

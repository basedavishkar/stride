"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Settings, LogOut, PieChart, Zap, Bot, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrandMark } from '@/components/ui/BrandMark';
import { createClient } from '@/lib/supabase/client';

const NAV_ITEMS = [
    { name: 'Dashboard', href: '/simulator', icon: LayoutDashboard },
    { name: 'Full Plan', href: '/simulator/plan', icon: PieChart },
    { name: 'Report', href: '/simulator/report', icon: FileText },
    { name: 'Advisor', href: '/simulator/advisor', icon: Bot },
    { name: 'Scenarios', href: '/simulator/scenarios', icon: Zap },
    { name: 'Settings', href: '/simulator/settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const supabase = createClient();
    const [user, setUser] = React.useState<any>(null);

    React.useEffect(() => {
        supabase.auth.getUser().then(({ data }) => setUser(data.user));
    }, [supabase]);

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 border-r border-white/10 bg-[#0a0c14] p-6 flex flex-col overflow-y-auto z-50">
            <BrandMark href="/" />
            <nav className="flex-1 mt-4 space-y-1">
                {NAV_ITEMS.map(item => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                                    : "text-white/60 hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <item.icon size={18} className={isActive ? "text-[#f6c65b]" : "text-white/40"} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
            <div className="border-t border-white/10 pt-4 mt-4">
                {user ? (
                    <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#f6c65b] to-[#ff9e45]" />
                        <div className="flex-1 overflow-hidden">
                            <p className="truncate text-sm font-medium text-white">Pro Member</p>
                            <p className="truncate text-xs text-white/40">{user.email}</p>
                        </div>
                        <LogOut
                            size={14}
                            className="text-white/40 cursor-pointer hover:text-white"
                            onClick={async () => {
                                await supabase.auth.signOut();
                                window.location.reload();
                            }}
                        />
                    </div>
                ) : (
                    <Link href="/signin">
                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-3 transition-colors hover:bg-white/10 cursor-pointer">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                                <Settings size={14} className="text-white/60" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">Sign In</p>
                                <p className="text-xs text-white/40">Sync your data</p>
                            </div>
                        </div>
                    </Link>
                )}
            </div>
        </aside>
    );
}

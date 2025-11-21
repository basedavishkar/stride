
import React from 'react';
import Link from 'next/link';
import { BrandMark } from '@/components/ui/BrandMark';
import { Twitter, Github, Linkedin } from 'lucide-react';

export function Footer() {
    return (
        <footer className="bg-[#0a0c14] border-t border-white/5 pt-20 pb-10">
            <div className="container mx-auto px-4">
                <div className="grid md:grid-cols-4 gap-12 mb-16">
                    <div className="col-span-2">
                        <BrandMark href="/" />
                        <p className="mt-6 text-white/40 max-w-sm leading-relaxed">
                            Stride is the wealth operating system for the next generation of builders.
                            Stop tracking coffee. Start architecting your freedom.
                        </p>
                        <div className="flex gap-4 mt-6">
                            <SocialLink icon={Twitter} href="#" />
                            <SocialLink icon={Github} href="#" />
                            <SocialLink icon={Linkedin} href="#" />
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-6">Product</h4>
                        <ul className="space-y-4 text-sm text-white/60">
                            <li><Link href="/simulator" className="hover:text-[#f6c65b]">Simulator</Link></li>
                            <li><Link href="/pricing" className="hover:text-[#f6c65b]">Pricing</Link></li>
                            <li><Link href="/simulator/advisor" className="hover:text-[#f6c65b]">AI Advisor</Link></li>
                            <li><Link href="#" className="hover:text-[#f6c65b]">Changelog</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-6">Legal</h4>
                        <ul className="space-y-4 text-sm text-white/60">
                            <li><Link href="#" className="hover:text-[#f6c65b]">Privacy Policy</Link></li>
                            <li><Link href="#" className="hover:text-[#f6c65b]">Terms of Service</Link></li>
                            <li><Link href="#" className="hover:text-[#f6c65b]">Security</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-white/40">
                        © 2024 Stride. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    );
}

function SocialLink({ icon: Icon, href }: any) {
    return (
        <Link href={href} className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-colors">
            <Icon size={18} />
        </Link>
    );
}

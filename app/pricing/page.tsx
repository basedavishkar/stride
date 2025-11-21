
import React from 'react';
import { Navbar } from '@/components/ui/navbar';
import { PricingTable } from '@/components/landing/PricingTable';
import { Footer } from '@/components/layout/Footer';

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-[#0a0c14] text-white">
            <Navbar />
            <main className="pt-20">
                <PricingTable />
            </main>
            <Footer />
        </div>
    );
}

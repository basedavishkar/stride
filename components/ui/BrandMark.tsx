
"use client";

import React from 'react';
import Link from 'next/link';

export function BrandMark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#f6c65b] to-[#ff9e45] shadow-[0_0_20px_rgba(246,198,91,0.2)] transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(246,198,91,0.4)] group-hover:scale-105">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
        <div className="absolute inset-[1px] rounded-[10px] border border-white/40" />

        <div className="h-8 w-8 rounded-lg bg-[#f6c65b] flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 7H7C5.89543 7 5 7.89543 5 9V10C5 11.1046 5.89543 12 7 12H17C18.1046 12 19 12.8954 19 14V15C19 16.1046 18.1046 17 17 17H7" stroke="#0a0c14" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div className="flex flex-col">
        <span className="font-display text-xl font-black tracking-tight text-white leading-none">STRIDE</span>
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f6c65b] opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
          Wealth
        </span>
      </div>
    </Link>
  );
}

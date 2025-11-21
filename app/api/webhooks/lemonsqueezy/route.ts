import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy_key'
);

export async function POST(req: Request) {
    try {
        const clone = req.clone();
        const event = await req.json();
        const signature = req.headers.get('x-signature');

        if (!signature) {
            return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
        }

        const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || 'dummy_secret';
        const hmac = crypto.createHmac('sha256', secret);
        const digest = hmac.update(await clone.text()).digest('hex');

        if (signature !== digest) {
            return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
        }

        if (event.meta.event_name === 'order_created') {
            const email = event.data.attributes.user_email;
            // In a real app, you might want to match by user_id passed in custom_data
            // For now, we'll match by email which is generally safe for digital goods

            const { data: users } = await supabase
                .from('auth.users') // This usually requires admin privileges or a specific RPC
                .select('id')
                .eq('email', email)
                .single();

            // Alternatively, if we passed userId in custom_data:
            // const userId = event.meta.custom_data.user_id;

            // Since we can't easily query auth.users directly without admin API, 
            // we'll assume the profile exists and update it by email if possible, 
            // or rely on the user_id if we passed it.

            // Let's assume we passed user_id in checkout custom data
            const userId = event.meta.custom_data?.user_id;

            if (userId) {
                await supabase
                    .from('profiles')
                    .update({ is_pro: true })
                    .eq('id', userId);
            }
        }

        return NextResponse.json({ received: true });
    } catch (err: any) {
        console.error('Webhook error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

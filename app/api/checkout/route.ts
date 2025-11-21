import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    const { variantId } = await req.json();

    if (!variantId) {
        return new NextResponse('Missing variantId', { status: 400 });
    }

    try {
        const reqData = {
            data: {
                type: "checkouts",
                attributes: {
                    checkout_data: {
                        custom: {
                            user_id: session.user.id
                        }
                    }
                },
                relationships: {
                    store: {
                        data: {
                            type: "stores",
                            id: process.env.LEMONSQUEEZY_STORE_ID || "11111"
                        }
                    },
                    variant: {
                        data: {
                            type: "variants",
                            id: variantId
                        }
                    }
                }
            }
        };

        const response = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
            method: 'POST',
            headers: {
                'Accept': 'application/vnd.api+json',
                'Content-Type': 'application/vnd.api+json',
                'Authorization': `Bearer ${process.env.LEMONSQUEEZY_API_KEY || 'dummy_key'}`
            },
            body: JSON.stringify(reqData)
        });

        const data = await response.json();

        if (data.errors) {
            console.error('Lemon Squeezy Error:', data.errors);
            throw new Error(data.errors[0].detail);
        }

        return NextResponse.json({ url: data.data.attributes.url });

    } catch (err: any) {
        console.error('Checkout error:', err);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

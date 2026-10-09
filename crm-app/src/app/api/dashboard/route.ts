import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const apiKey = process.env.MOCKAROO_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { success: false, error: 'MOCKAROO_API_KEY is completely missing from Vercel environment settings.' },
      { status: 500 }
    );
  }

  try {
    // Pass your live API key directly through the standard cloud endpoint format
    const response = await fetch(
      `https://mockaroo.com{apiKey}`,
      {
        method: 'GET',
        headers: { 
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        next: { revalidate: 0 } // Bypasses caches so it updates when your schema updates!
      }
    );

    if (!response.ok) {
      throw new Error(`Mockaroo Database responded with error code: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json({ success: true, count: data.length, users: data });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, errorMessage: error.message },
      { status: 500 }
    );
  }
}

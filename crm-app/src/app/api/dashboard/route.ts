// crm-app/src/app/api/dashboard/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  // 1. Pull the secret key securely from Vercel's Environment Variables at runtime
  const apiKey = process.env.MOCKAROO_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Critical Configuration Error: MOCKAROO_API_KEY is missing from environment variables.' },
      { status: 500 }
    );
  }

  try {
    // 2. Fetch all 448 rows from your live cloud database stream
    const response = await fetch(
      `https://mockaroo.com{apiKey}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        next: { revalidate: 60 } // Smart cloud cache: refreshes data every 60 seconds
      }
    );

    if (!response.ok) {
      throw new Error(`Mockaroo Database returned error status: ${response.status}`);
    }

    const data = await response.json();

    // 3. Return the clean user analytics array straight to our frontend dashboard components
    return NextResponse.json({ success: true, count: data.length, users: data });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to establish cloud database handshake.' },
      { status: 500 }
    );
  }
}


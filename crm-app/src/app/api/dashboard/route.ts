// crm-app/src/app/api/dashboard/route.ts
import { NextResponse } from 'next/server';
import axios from 'axios';

export const dynamic = 'force-dynamic';

export async function GET() {
  const apiKey = process.env.MOCKAROO_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { success: false, error: 'MOCKAROO_API_KEY is missing from Vercel environment settings.' },
      { status: 500 }
    );
  }

  try {
    // Fire a robust live API call directly to your cloud schema using Axios
    const response = await axios.get(
      `https://mockaroo.com{apiKey}`,
      {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10-second safety gateway timeout
      }
    );

    // Stream your live, custom-generating Mockaroo database rows directly to the UI
    return NextResponse.json({ success: true, count: response.data.length, users: response.data });

  } catch (error: any) {
    return NextResponse.json(
      { 
        success: false, 
        errorMessage: error.message || 'Failed to establish cloud API handshake.',
        details: error.response?.data || 'No response payload'
      },
      { status: 500 }
    );
  }
}

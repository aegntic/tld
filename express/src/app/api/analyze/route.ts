import { rankDomain, generateBeastmode } from '@/lib/ai-client';
import { NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { domain, mode } = await req.json();

    if (!domain) {
      return NextResponse.json({ error: 'Domain is required' }, { status: 400 });
    }

    // Mode 'rank' = Cheap Model (Fast)
    if (mode === 'rank') {
      const result = await rankDomain(domain);
      return NextResponse.json(result);
    }

    // Mode 'beastmode' = Premium Model (Slow, Deep)
    if (mode === 'beastmode') {
      const result = await generateBeastmode(domain);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

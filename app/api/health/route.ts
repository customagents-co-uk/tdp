import { NextResponse } from 'next/server';
import { getHeadlessHealth } from '@/lib/hostinger-headless';

export async function GET() {
  const health = await getHeadlessHealth();
  return NextResponse.json(health, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

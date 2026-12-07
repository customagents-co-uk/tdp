import { NextRequest, NextResponse } from 'next/server';
import { getHeadlessHealth, getPublicHealthStatus } from '@/lib/hostinger-headless';
import { isAuthorizedAdminBearer } from '@/lib/server-security';

export async function GET(request: NextRequest) {
  const isAdmin = isAuthorizedAdminBearer(request.headers.get('authorization'));
  const payload = isAdmin
    ? await getHeadlessHealth()
    : await getPublicHealthStatus();

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    
    // Clear auth tokens
    cookieStore.delete('auth-token');
    cookieStore.delete('admin-token');
    
    return NextResponse.json({
      message: 'Logout exitoso'
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

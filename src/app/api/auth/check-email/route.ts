import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { email } = await request.json();
    
    if (!email) {
      return NextResponse.json(
        { error: 'Email es requerido' },
        { status: 400 }
      );
    }
    
    // Check if user exists
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    
    if (!user) {
      return NextResponse.json(
        { exists: false, message: 'Usuario no registrado' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      exists: true,
      isLocked: user.isLocked,
      loginAttempts: user.loginAttempts
    });
    
  } catch (error) {
    console.error('Check email error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

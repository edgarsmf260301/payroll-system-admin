import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { verifyPassword, createToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      );
    }
    
    // Find user
    const user = await User.findOne({ email });
    
    if (!user) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }
    
    // Check if user is locked
    if (user.isLocked) {
      return NextResponse.json(
        { error: 'Cuenta bloqueada. Contacte al administrador.' },
        { status: 423 }
      );
    }
    
    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);
    
    if (!isValidPassword) {
      // Increment login attempts
      user.loginAttempts += 1;
      user.lastLoginAttempt = new Date();
      
      // Lock account if max attempts reached
      if (user.loginAttempts >= 2) {
        user.isLocked = true;
      }
      
      await user.save();
      
      const remainingAttempts = Math.max(0, 2 - user.loginAttempts);
      
      if (user.isLocked) {
        return NextResponse.json(
          { error: 'Cuenta bloqueada después de 2 intentos fallidos. Contacte al administrador.' },
          { status: 423 }
        );
      }
      
      return NextResponse.json(
        { error: `Credenciales inválidas. Intentos restantes: ${remainingAttempts}` },
        { status: 401 }
      );
    }
    
    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.isLocked = false;
    await user.save();
    
    // Create token
    const token = await createToken({
      userId: user._id,
      email: user.email,
      type: 'user'
    });
    
    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 // 24 hours
    });
    
    return NextResponse.json({
      message: 'Login exitoso',
      user: {
        id: user._id,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

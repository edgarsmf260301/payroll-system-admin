import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword, getAdminSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getAdminSession();
    
    if (!session || session.type !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    await dbConnect();
    
    const users = await User.find({}, {
      password: 0 // Exclude password from response
    }).sort({ createdAt: -1 });
    
    return NextResponse.json({ users });
    
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    
    if (!session || session.type !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    await dbConnect();
    
    const { email, password, confirmPassword } = await request.json();
    
    if (!email || !password || !confirmPassword) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }
    
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Las contraseñas no coinciden' },
        { status: 400 }
      );
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'El usuario ya existe' },
        { status: 409 }
      );
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      loginAttempts: 0,
      isLocked: false
    });
    
    await user.save();
    
    return NextResponse.json({
      message: 'Usuario creado exitosamente',
      user: {
        id: user._id,
        email: user.email,
        loginAttempts: user.loginAttempts,
        isLocked: user.isLocked,
        createdAt: user.createdAt
      }
    });
    
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { createToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const connection = await dbConnect();
    console.log('MongoDB connection state:', connection.connection.readyState);
    console.log('Connected to database:', connection.connection.name);
    
    const { email, password } = await request.json();
    
    console.log('Admin login attempt:', { email, password: '***' });
    
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      );
    }
    
    // Debug: Check all collections in the database
    const collections = await connection.connection.db.listCollections().toArray();
    console.log('Available collections:', collections.map(c => c.name));
    
    // Debug: Try to find admin with different approaches
    console.log('Searching for admin with email:', email);
    
    // Try exact match first
    let admin = await Admin.findOne({ email: email });
    console.log('Exact match result:', admin ? 'Found' : 'Not found');
    
    if (!admin) {
      // Try with trimmed and lowercase
      admin = await Admin.findOne({ email: email.trim().toLowerCase() });
      console.log('Trimmed lowercase match result:', admin ? 'Found' : 'Not found');
    }
    
    if (!admin) {
      // Try case insensitive search
      admin = await Admin.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
      console.log('Case insensitive match result:', admin ? 'Found' : 'Not found');
    }
    
    if (!admin) {
      // List all admins for debugging
      const allAdmins = await Admin.find({});
      console.log('All admins in database:', allAdmins.map(a => ({ email: a.email, id: a._id })));
    }
    
    console.log('Final admin found:', admin ? 'Yes' : 'No');
    if (admin) {
      console.log('Admin details:', {
        id: admin._id,
        email: admin.email,
        emailLength: admin.email.length,
        password: admin.password,
        passwordLength: admin.password.length
      });
      console.log('Password match:', password === admin.password);
    }
    
    if (!admin) {
      return NextResponse.json(
        { error: 'Credenciales inválidas - Admin no encontrado' },
        { status: 401 }
      );
    }
    
    // Verify password (plain text comparison for admin)
    if (password !== admin.password) {
      console.log('Password mismatch:', { input: password, stored: admin.password });
      return NextResponse.json(
        { error: 'Credenciales inválidas - Contraseña incorrecta' },
        { status: 401 }
      );
    }
    
    // Create token
    const token = await createToken({
      adminId: admin._id,
      email: admin.email,
      type: 'admin'
    });
    
    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('admin-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 // 24 hours
    });
    
    return NextResponse.json({
      message: 'Login de administrador exitoso',
      admin: {
        id: admin._id,
        email: admin.email
      }
    });
    
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';

export async function GET() {
  try {
    await dbConnect();
    
    const admins = await Admin.find({});
    
    return NextResponse.json({
      count: admins.length,
      admins: admins.map(admin => ({
        id: admin._id,
        email: admin.email,
        emailLength: admin.email.length,
        password: admin.password,
        passwordLength: admin.password.length,
        createdAt: admin.createdAt
      }))
    });
    
  } catch (error) {
    console.error('Debug admin error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

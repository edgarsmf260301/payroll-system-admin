import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';

export async function POST() {
  try {
    await dbConnect();
    
    // Delete existing admin first
    await Admin.deleteMany({ email: 'sistemacontablemf@gmail.com' });
    console.log('Deleted existing admin if any');
    
    // Create admin user with exact credentials
    const admin = new Admin({
      email: 'sistemacontablemf@gmail.com',
      password: 'Mf21012025'
    });
    
    await admin.save();
    console.log('Admin user created successfully');
    
    // Verify the admin was created
    const verifyAdmin = await Admin.findOne({ email: 'sistemacontablemf@gmail.com' });
    
    return NextResponse.json({
      success: true,
      message: 'Admin creado exitosamente',
      admin: {
        id: verifyAdmin?._id,
        email: verifyAdmin?.email,
        passwordLength: verifyAdmin?.password.length,
        created: !!verifyAdmin
      }
    });
    
  } catch (error) {
    console.error('Error creating admin:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor', details: error.message },
      { status: 500 }
    );
  }
}

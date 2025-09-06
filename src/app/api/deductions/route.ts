import clientPromise from '@/lib/db/mongo';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';

// POST: Registrar una deducción
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { date, companyId, employeeId, type } = body;
    if (!date || !companyId || !employeeId || !type) {
      return NextResponse.json({ ok: false, error: 'Todos los campos son obligatorios.' }, { status: 400 });
    }
    const client = await clientPromise;
    const db = client.db('accounting-system');
    // Validar que la empresa existe
    const company = await db.collection('Companies').findOne({ _id: new ObjectId(companyId) });
    if (!company) {
      return NextResponse.json({ ok: false, error: 'La empresa seleccionada no existe.' }, { status: 400 });
    }
    // Validar que el empleado existe en esa empresa
    const employee = await db.collection('Employees').findOne({ employeeId, companyId: new ObjectId(companyId) });
    if (!employee) {
      return NextResponse.json({ ok: false, error: 'El empleado seleccionado no existe en la empresa.' }, { status: 400 });
    }
    // Insertar deducción
    const result = await db.collection('Deductions').insertOne({
      date,
      companyId: new ObjectId(companyId),
      employeeId,
      type,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return NextResponse.json({ ok: true, insertedId: result.insertedId });
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'Error interno del servidor.' }, { status: 500 });
  }
}

// GET: Listar deducciones (opcionalmente por empresa o empleado)
export async function GET(request: Request) {
  try {
    const url = request.url ? new URL(request.url, 'http://localhost') : null;
    const companyId = url?.searchParams.get('companyId');
    const employeeId = url?.searchParams.get('employeeId');
    const startDate = url?.searchParams.get('startDate');
    const endDate = url?.searchParams.get('endDate');
    const type = url?.searchParams.get('type');
    const match: any = {};
    if (companyId) match.companyId = new ObjectId(companyId);
    if (employeeId) match.employeeId = employeeId;
    if (type) match.type = type;
    if (startDate && endDate) {
      match.date = {
        $gte: startDate,
        $lte: endDate
      };
    }
    const client = await clientPromise;
    const db = client.db('accounting-system');
    // Join con empleados y empresas para mostrar nombres
    const deductions = await db.collection('Deductions').aggregate([
      { $match: match },
      {
        $lookup: {
          from: 'Companies',
          localField: 'companyId',
          foreignField: '_id',
          as: 'company',
        },
      },
      { $unwind: { path: '$company', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'Employees',
          localField: 'employeeId',
          foreignField: 'employeeId',
          as: 'employee',
        },
      },
      { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          date: 1,
          type: 1,
          companyName: '$company.name',
          employeeName: '$employee.fullName',
          employeeId: 1,
          createdAt: 1,
        },
      },
      { $sort: { date: -1, createdAt: -1 } },
    ]).toArray();
    return NextResponse.json({ ok: true, deductions });
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'Error interno del servidor.' }, { status: 500 });
  }
}

// PUT: Actualizar una deducción
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { _id, date, companyId, employeeId } = body;
    if (!_id || !date || !companyId || !employeeId) {
      return NextResponse.json({ ok: false, error: 'Todos los campos son obligatorios.' }, { status: 400 });
    }
    const client = await clientPromise;
    const db = client.db('accounting-system');
    // Validar que la deducción existe
    const deduction = await db.collection('Deductions').findOne({ _id: new ObjectId(_id) });
    if (!deduction) {
      return NextResponse.json({ ok: false, error: 'La deducción no existe.' }, { status: 404 });
    }
    // Validar que la empresa existe
    const company = await db.collection('Companies').findOne({ _id: new ObjectId(companyId) });
    if (!company) {
      return NextResponse.json({ ok: false, error: 'La empresa seleccionada no existe.' }, { status: 400 });
    }
    // Validar que el empleado existe en esa empresa
    const employee = await db.collection('Employees').findOne({ employeeId, companyId: new ObjectId(companyId) });
    if (!employee) {
      return NextResponse.json({ ok: false, error: 'El empleado seleccionado no existe en la empresa.' }, { status: 400 });
    }
    // Actualizar deducción (sin permitir cambiar 'type')
    const result = await db.collection('Deductions').updateOne(
      { _id: new ObjectId(_id) },
      {
        $set: {
          date,
          companyId: new ObjectId(companyId),
          employeeId,
          updatedAt: new Date(),
        },
      }
    );
    return NextResponse.json({ ok: true, modifiedCount: result.modifiedCount });
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'Error interno del servidor.' }, { status: 500 });
  }
}

// DELETE: Eliminar una deducción
export async function DELETE(request: Request) {
  try {
    const url = request.url ? new URL(request.url, 'http://localhost') : null;
    const id = url?.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ ok: false, error: 'ID de la deducción es requerido.' }, { status: 400 });
    }
    const client = await clientPromise;
    const db = client.db('accounting-system');
    const result = await db.collection('Deductions').deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return NextResponse.json({ ok: false, error: 'Deducción no encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, deletedCount: result.deletedCount });
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'Error interno del servidor.' }, { status: 500 });
  }
} 
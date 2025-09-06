import clientPromise from "@/lib/db/mongo";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { validateEmployeeData, sanitizeEmployeeData } from "@/utils/validations";

// POST: Crear un nuevo empleado
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Sanitizar y validar los datos
    const sanitizedData = sanitizeEmployeeData(body);
    const validation = validateEmployeeData(sanitizedData);
    
    if (!validation.isValid) {
      return NextResponse.json({ 
        ok: false, 
        error: validation.errors.join(", ") 
      }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("accounting-system");
    
    // Verificar que la empresa existe
    const company = await db.collection("Companies").findOne({ 
      _id: new ObjectId(sanitizedData.companyId) 
    });
    
    if (!company) {
      return NextResponse.json({ 
        ok: false, 
        error: "La empresa seleccionada no existe" 
      }, { status: 400 });
    }
    
    // Validar que el ID del empleado sea único en la empresa
    const existingEmployee = await db.collection("Employees").findOne({ 
      employeeId: sanitizedData.employeeId,
      companyId: new ObjectId(sanitizedData.companyId)
    });
    
    if (existingEmployee) {
      return NextResponse.json({ 
        ok: false, 
        error: "Ya existe un empleado con esta Identificación en esta empresa" 
      }, { status: 400 });
    }

    // Preparar datos del empleado, siempre guardar los campos como string con dos decimales
    // Formatear decimales con coma
    function toCommaDecimal(val: any) {
      if (val === undefined || val === null) return "";
      let num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, '.'));
      if (isNaN(num)) return "";
      return num.toFixed(2).replace('.', ',');
    }
    const employeeData: any = {
      fullName: sanitizedData.fullName,
      employeeId: sanitizedData.employeeId,
      hireDate: sanitizedData.hireDate,
      position: sanitizedData.position,
      weekendWork: sanitizedData.weekendWork,
      companyId: new ObjectId(sanitizedData.companyId) as any,
      createdAt: new Date(),
      updatedAt: new Date(),
      estatus: 'Laborando',
      registeredInSocialSecurity: sanitizedData.registeredInSocialSecurity !== undefined ? sanitizedData.registeredInSocialSecurity : true,
      baseSalary: toCommaDecimal(sanitizedData.baseSalary),
      foodBonus: toCommaDecimal(sanitizedData.foodBonus),
      nightBonus: toCommaDecimal(sanitizedData.nightBonus)
    };

    const result = await db.collection("Employees").insertOne(employeeData);

    return NextResponse.json({ ok: true, insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating employee:", error);
    return NextResponse.json({ 
      ok: false, 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}

// GET: Obtener todos los empleados
export async function GET(request: Request) {
  try {
    const client = await clientPromise;
    const db = client.db("accounting-system");
    const url = request.url ? new URL(request.url, 'http://localhost') : null;
    const companyId = url?.searchParams.get('companyId');
    const match: any = {};
    if (companyId) {
      match.companyId = new ObjectId(companyId);
    }
    // Obtener empleados y hacer join con las empresas para obtener información de la empresa
    const employees = await db.collection("Employees")
      .aggregate([
        { $match: match },
        {
          $lookup: {
            from: "Companies",
            localField: "companyId",
            foreignField: "_id",
            as: "company"
          }
        },
        {
          $unwind: {
            path: "$company",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 1,
            fullName: 1,
            employeeId: 1,
            hireDate: 1,
            position: 1,
            salary: 1,
            bonuses: 1,
            baseSalary: 1,
            foodBonus: 1,
            nightBonus: 1,
            weekendWork: 1,
            companyId: 1,
            companyName: "$company.name",
            createdAt: 1,
            updatedAt: 1,
            registeredInSocialSecurity: 1
          }
        },
        { $sort: { createdAt: -1 } }
      ]).toArray();
    return NextResponse.json({ ok: true, employees });
  } catch (error) {
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}

// PUT: Actualizar un empleado
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { _id, ...updateData } = body;
    
    // Validar que el ID del empleado existe
    if (!_id || !ObjectId.isValid(_id)) {
      return NextResponse.json({ 
        ok: false, 
        error: "ID de empleado inválido" 
      }, { status: 400 });
    }
    
    // Sanitizar y validar los datos de actualización
    const sanitizedData = sanitizeEmployeeData(updateData);
    const validation = validateEmployeeData(sanitizedData);
    
    if (!validation.isValid) {
      return NextResponse.json({ 
        ok: false, 
        error: validation.errors.join(", ") 
      }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db("accounting-system");
    
    // Verificar que el empleado existe
    const existingEmployee = await db.collection("Employees").findOne({ 
      _id: new ObjectId(_id) 
    });
    
    if (!existingEmployee) {
      return NextResponse.json({ 
        ok: false, 
        error: "Empleado no encontrado" 
      }, { status: 404 });
    }
    
    // Verificar que la empresa existe (si se está actualizando)
    if (sanitizedData.companyId) {
      const company = await db.collection("Companies").findOne({ 
        _id: new ObjectId(sanitizedData.companyId) 
      });
      
      if (!company) {
        return NextResponse.json({ 
          ok: false, 
          error: "La empresa seleccionada no existe" 
        }, { status: 400 });
      }
    }
    
    // Verificar si el ID del empleado ya existe en otro registro de la misma empresa
    if (sanitizedData.employeeId && sanitizedData.companyId) {
      const duplicateEmployee = await db.collection("Employees").findOne({ 
        employeeId: sanitizedData.employeeId,
        companyId: new ObjectId(sanitizedData.companyId),
        _id: { $ne: new ObjectId(_id) }
      });
      
      if (duplicateEmployee) {
        return NextResponse.json({ 
          ok: false, 
          error: "Ya existe un empleado con esta Identificación en esta empresa" 
        }, { status: 400 });
      }
    }

    // Formatear decimales con coma
    function toCommaDecimal(val: any) {
      if (val === undefined || val === null) return "";
      let num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, '.'));
      if (isNaN(num)) return "";
      return num.toFixed(2).replace('.', ',');
    }
    const dataToUpdate = {
      ...sanitizedData,
      baseSalary: toCommaDecimal(sanitizedData.baseSalary),
      foodBonus: toCommaDecimal(sanitizedData.foodBonus),
      nightBonus: toCommaDecimal(sanitizedData.nightBonus),
      updatedAt: new Date()
    };
    // Nunca permitir modificar hireDate en edición
    if (dataToUpdate.hireDate !== undefined) {
      delete dataToUpdate.hireDate;
    }
    // Si no viene el campo, por defecto true
    if (dataToUpdate.registeredInSocialSecurity === undefined) {
      dataToUpdate.registeredInSocialSecurity = true;
    }
    if (dataToUpdate.companyId) {
      (dataToUpdate as any).companyId = new ObjectId(dataToUpdate.companyId);
    }
    const result = await db.collection("Employees").updateOne(
      { _id: new ObjectId(_id) },
      { $set: dataToUpdate }
    );
    return NextResponse.json({ ok: true, modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating employee:", error);
    return NextResponse.json({ 
      ok: false, 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}

// DELETE: Eliminar un empleado
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ ok: false, error: "ID del empleado es requerido" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("accounting-system");
    
    const result = await db.collection("Employees").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ ok: false, error: "Empleado no encontrado" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, deletedCount: result.deletedCount });
  } catch (error) {
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
} 
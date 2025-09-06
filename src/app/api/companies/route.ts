import clientPromise from "@/lib/db/mongo";
import { NextResponse } from "next/server";
import { validateCompanyData, sanitizeCompanyData } from "@/utils/validations";

// POST: Crear una nueva empresa
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Sanitizar y validar los datos
    const sanitizedData = sanitizeCompanyData(body);
    const validation = validateCompanyData(sanitizedData);
    
    if (!validation.isValid) {
      return NextResponse.json({ 
        ok: false, 
        error: validation.errors.join(", ") 
      }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("accounting-system");
    
    // Validar que el RIF sea único
    const existingCompany = await db.collection("Companies").findOne({ 
      rif: sanitizedData.rif 
    });
    
    if (existingCompany) {
      return NextResponse.json({ 
        ok: false, 
        error: "Ya existe una empresa con este RIF" 
      }, { status: 400 });
    }

    // Formatear decimales con coma
    function toCommaDecimal(val: any) {
      if (val === undefined || val === null) return "";
      let num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, '.'));
      if (isNaN(num)) return "";
      return num.toFixed(2).replace('.', ',');
    }
    // Convertir datos a la nueva estructura en inglés
    const companyData = {
      name: sanitizedData.name,
      rif: sanitizedData.rif,
      baseSalary: toCommaDecimal(sanitizedData.baseSalary),
      foodBonus: toCommaDecimal(sanitizedData.foodBonus),
      nightBonus: toCommaDecimal(sanitizedData.nightBonus),
      weekendWork: sanitizedData.weekendWork,
      saturday: sanitizedData.saturday,
      sunday: sanitizedData.sunday,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection("Companies").insertOne(companyData);

    return NextResponse.json({ ok: true, insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating company:", error);
    return NextResponse.json({ 
      ok: false, 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}

// GET: Obtener todas las empresas
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("accounting-system");
    const companies = await db.collection("Companies").find({}).toArray();

    // Convertir datos de la estructura antigua a la nueva si es necesario
    const convertedCompanies = companies.map(company => {
      // Si tiene campos en español, convertirlos a inglés
      if (company.nombre) {
        return {
          _id: company._id,
          name: company.nombre,
          rif: company.rif,
          baseSalary: company.salarioBase,
          foodBonus: company.bonoAlimenticio,
          nightBonus: company.bonoNocturno,
          weekendWork: company.trabajaFines,
          saturday: company.sabado,
          sunday: company.domingo,
          createdAt: company.createdAt,
          updatedAt: company.updatedAt
        };
      }
      // Si ya tiene campos en inglés, devolverlos tal como están
      return company;
    });

    return NextResponse.json({ ok: true, companies: convertedCompanies });
  } catch (error) {
    console.error("Error fetching companies:", error);
    return NextResponse.json({ 
      ok: false, 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}

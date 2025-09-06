const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

async function migrateCompanies() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI no está definida en .env.local');
    process.exit(1);
  }
  
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Conectado a MongoDB');

    const db = client.db('accounting-system');
    const companiesCollection = db.collection('Companies');

    // Buscar empresas con campos en español
    const companiesWithSpanishFields = await companiesCollection.find({
      $or: [
        { nombre: { $exists: true } },
        { salarioBase: { $exists: true } },
        { bonoAlimenticio: { $exists: true } },
        { bonoNocturno: { $exists: true } },
        { trabajaFines: { $exists: true } },
        { sabado: { $exists: true } },
        { domingo: { $exists: true } }
      ]
    }).toArray();

    console.log(`Encontradas ${companiesWithSpanishFields.length} empresas con campos en español`);

    for (const company of companiesWithSpanishFields) {
      const updateData = {
        name: company.nombre,
        baseSalary: company.salarioBase,
        foodBonus: company.bonoAlimenticio,
        nightBonus: company.bonoNocturno,
        weekendWork: company.trabajaFines,
        saturday: company.sabado,
        sunday: company.domingo,
        updatedAt: new Date()
      };

      // Agregar createdAt si no existe
      if (!company.createdAt) {
        updateData.createdAt = new Date();
      }

      await companiesCollection.updateOne(
        { _id: company._id },
        { 
          $set: updateData,
          $unset: {
            nombre: "",
            salarioBase: "",
            bonoAlimenticio: "",
            bonoNocturno: "",
            trabajaFines: "",
            sabado: "",
            domingo: ""
          }
        }
      );

      console.log(`Migrada empresa: ${company.nombre || company.name}`);
    }

    console.log('Migración completada exitosamente');

  } catch (error) {
    console.error('Error durante la migración:', error);
  } finally {
    await client.close();
    console.log('Conexión cerrada');
  }
}

// Ejecutar migración si el script se ejecuta directamente
if (require.main === module) {
  migrateCompanies();
}

module.exports = { migrateCompanies }; 
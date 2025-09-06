import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/db/mongo';
import { ObjectId } from 'mongodb';

const RATE_ID = '67fe64f66d95bee744c508af';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const client = await clientPromise;
  const db = client.db('accounting-system');

  if (req.method === 'GET') {
    // Buscar por ObjectId o string
    const rate = await db.collection('Rate').findOne({ $or: [
      { _id: new ObjectId(RATE_ID) },
      { _id: RATE_ID }
    ] } as any);
    if (!rate) return res.status(404).json({ error: 'No encontrado' });
    return res.status(200).json({
      value: rate.Tasa,
      inces: rate.INCES,
      ivss: rate.IVSS,
      faov: rate.FAOV,
      socialAssistance: rate.socialAssistance
    });
  }

  if (req.method === 'PUT') {
    const { value, inces, ivss, faov, socialAssistance } = req.body;
    if (typeof value !== 'string') return res.status(400).json({ error: 'Valor inválido' });
    await db.collection('Rate').updateOne(
      { $or: [
        { _id: new ObjectId(RATE_ID) },
        { _id: RATE_ID }
      ] } as any,
      { $set: { Tasa: value, INCES: String(inces), IVSS: String(ivss), FAOV: String(faov), socialAssistance: socialAssistance ? String(socialAssistance) : '' } },
      { upsert: true }
    );
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}

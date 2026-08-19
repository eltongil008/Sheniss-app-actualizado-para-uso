import { prisma } from '../../../lib/prisma';

export async function POST(req) {
  const { id } = await req.json();

  await prisma.product.delete({
    where: { id }
  });

  return Response.json({ ok: true });
}
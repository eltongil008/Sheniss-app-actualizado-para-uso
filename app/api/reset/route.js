import { prisma } from '../../lib/prisma';

export async function POST(req) {
  try {
    const { username, password } = await req.json();

    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return Response.json(
        { error: 'Utilizador não encontrado' },
        { status: 404 }
      );
    }

    await prisma.user.update({
      where: { username },
      data: { password }
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('ERRO COMPLETO:', error);

    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
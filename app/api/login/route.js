import { prisma } from '../../lib/prisma';
import { SignJWT } from 'jose';

const SECRET = new TextEncoder().encode('super-secret-key-123');

export async function POST(req) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return Response.json(
        { error: 'Preenche todos os campos' },
        { status: 400 }
      );
    }

    // buscar utilizador
    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return Response.json(
        { error: 'Utilizador não encontrado' },
        { status: 404 }
      );
    }

    // validar password (simples)
    if (user.password !== password) {
      return Response.json(
        { error: 'Password incorreta' },
        { status: 401 }
      );
    }

    // criar token JWT
    const token = await new SignJWT({
      id: user.id,
      username: user.username
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .sign(SECRET);

    // resposta
    return Response.json({
      message: 'Login feito com sucesso',
      token,
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    return Response.json(
      { error: 'Erro interno no servidor' },
      { status: 500 }
    );
  }
}
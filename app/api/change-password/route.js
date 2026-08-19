import { prisma } from '../../lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();

    const { username, oldPassword, newPassword } = body;

    console.log("🔥 DADOS RECEBIDOS:", body);

    if (!username || !oldPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Dados incompletos' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilizador não encontrado' },
        { status: 404 }
      );
    }

    if (user.password !== oldPassword) {
      return NextResponse.json(
        { error: 'Password atual incorreta' },
        { status: 401 }
      );
    }

    await prisma.user.update({
      where: { username },
      data: { password: newPassword }
    });

    return NextResponse.json(
      { message: 'Password alterada com sucesso' },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ ERRO NO SERVER:", error);

    return NextResponse.json(
      { error: 'Erro no servidor' },
      { status: 500 }
    );
  }
}
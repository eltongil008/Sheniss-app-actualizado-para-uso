import { cookies } from 'next/headers';

export async function POST() {

  try {

    const cookieStore =
      await cookies();

    // Apagar token da sessão
    cookieStore.set(
      'token',
      '',
      {
        httpOnly: true,
        expires: new Date(0),
        path: '/',
        sameSite: 'lax',
        secure:
          process.env.NODE_ENV === 'production'
      }
    );


    return Response.json({

      success: true,

      message:
        'Logout realizado com sucesso'

    });


  } catch (error) {

    console.error(
      'Erro no logout:',
      error
    );


    return Response.json(

      {
        success: false,

        error:
          'Erro ao fazer logout'
      },

      {
        status: 500
      }

    );

  }

}
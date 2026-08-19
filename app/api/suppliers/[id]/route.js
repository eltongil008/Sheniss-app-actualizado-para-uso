import { prisma } from '../../../lib/prisma';


// ======================================================
// ATUALIZAR FORNECEDOR
// ======================================================

export async function PATCH(
  req,
  { params }
) {

  try {

    const id = Number(params.id);

    const data = await req.json();


    if (!id) {

      return Response.json(

        {
          error: 'Fornecedor inválido'
        },

        {
          status: 400
        }

      );

    }


    const supplier =
      await prisma.supplier.update({

        where: {

          id

        },

        data: {

          name:
            data.name?.trim(),

          contactPerson:
            data.contactPerson || null,

          phone:
            data.phone || null,

          whatsapp:
            data.whatsapp || null,

          email:
            data.email || null,

          address:
            data.address || null,

          nuit:
            data.nuit || null,

          notes:
            data.notes || null

        }

      });


    return Response.json(supplier);


  } catch (error) {

    console.error(error);


    return Response.json(

      {
        error: 'Erro ao atualizar fornecedor'
      },

      {
        status: 500
      }

    );

  }

}



// ======================================================
// APAGAR FORNECEDOR
// ======================================================

export async function DELETE(
  req,
  { params }
) {

  try {

    const id = Number(params.id);


    if (!id) {

      return Response.json(

        {
          error: 'Fornecedor inválido'
        },

        {
          status: 400
        }

      );

    }


    await prisma.supplier.delete({

      where: {

        id

      }

    });


    return Response.json({

      success: true

    });


  } catch (error) {

    console.error(error);


    return Response.json(

      {
        error:
          'Não foi possível apagar o fornecedor'
      },

      {
        status: 500
      }

    );

  }

}
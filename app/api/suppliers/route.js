import { prisma } from '../../lib/prisma';


// ======================================================
// LISTAR FORNECEDORES
// ======================================================

export async function GET() {

  try {

    const suppliers = await prisma.supplier.findMany({

      include: {

        purchases: {

          include: {

            product: true

          },

          orderBy: {

            createdAt: 'desc'

          }

        }

      },

      orderBy: {

        name: 'asc'

      }

    });


    return Response.json(suppliers);


  } catch (error) {

    console.error(error);


    return Response.json(

      {
        error: 'Erro ao carregar fornecedores'
      },

      {
        status: 500
      }

    );

  }

}



// ======================================================
// CRIAR FORNECEDOR
// ======================================================

export async function POST(req) {

  try {

    const data = await req.json();


    if (!data.name?.trim()) {

      return Response.json(

        {
          error: 'O nome do fornecedor é obrigatório'
        },

        {
          status: 400
        }

      );

    }


    const existingSupplier =
      await prisma.supplier.findFirst({

        where: {

          name: data.name.trim()

        }

      });


    if (existingSupplier) {

      return Response.json(

        {
          error: 'Já existe um fornecedor com este nome'
        },

        {
          status: 400
        }

      );

    }


    const supplier =
      await prisma.supplier.create({

        data: {

          name: data.name.trim(),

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
        error: 'Erro ao criar fornecedor'
      },

      {
        status: 500
      }

    );

  }

}
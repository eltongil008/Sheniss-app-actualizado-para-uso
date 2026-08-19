import { prisma } from '../../lib/prisma';


// ======================================================
// LISTAR COMPRAS
// ======================================================

export async function GET() {

  try {

    const purchases =
      await prisma.purchase.findMany({

        include: {

          supplier: true,

          product: true

        },

        orderBy: {

          createdAt: 'desc'

        }

      });


    return Response.json(purchases);


  } catch (error) {

    console.error(error);


    return Response.json(

      {
        error: 'Erro ao carregar compras'
      },

      {
        status: 500
      }

    );

  }

}



// ======================================================
// REGISTRAR COMPRA
// ======================================================

export async function POST(req) {

  try {

    const data = await req.json();


    const supplierId =
      Number(data.supplierId);

    const productId =
      Number(data.productId);

    const quantity =
      Number(data.quantity);

    const costPrice =
      Number(data.costPrice);


    // ==================================================
    // VALIDAR DADOS
    // ==================================================

    if (

      !supplierId ||

      !productId ||

      quantity <= 0 ||

      costPrice < 0

    ) {

      return Response.json(

        {
          error:
            'Preencha corretamente todos os campos da compra'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // PROCURAR FORNECEDOR
    // ==================================================

    const supplier =
      await prisma.supplier.findUnique({

        where: {

          id: supplierId

        }

      });


    if (!supplier) {

      return Response.json(

        {
          error: 'Fornecedor não encontrado'
        },

        {
          status: 404
        }

      );

    }


    // ==================================================
    // PROCURAR PRODUTO
    // ==================================================

    const product =
      await prisma.product.findUnique({

        where: {

          id: productId

        }

      });


    if (!product) {

      return Response.json(

        {
          error: 'Produto não encontrado'
        },

        {
          status: 404
        }

      );

    }


    const total =
      quantity * costPrice;


    // ==================================================
    // TRANSAÇÃO
    // ==================================================

    const result =
      await prisma.$transaction(

        async (tx) => {


          // --------------------------------------------
          // CRIAR COMPRA
          // --------------------------------------------

          const purchase =
            await tx.purchase.create({

              data: {

                supplierId,

                productId,

                quantity,

                costPrice,

                total

              },

              include: {

                supplier: true,

                product: true

              }

            });


          // --------------------------------------------
          // ATUALIZAR STOCK E PREÇO DE CUSTO
          // --------------------------------------------

          await tx.product.update({

            where: {

              id: productId

            },

            data: {

              stock: {

                increment: quantity

              },

              costPrice

            }

          });


          return purchase;

        }

      );


    return Response.json(result);


  } catch (error) {

    console.error(error);


    return Response.json(

      {
        error: 'Erro ao registrar compra'
      },

      {
        status: 500
      }

    );

  }

}
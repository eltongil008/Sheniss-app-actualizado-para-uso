import { prisma } from '../../lib/prisma';

export async function GET() {

  try {

    const losses = await prisma.productLoss.findMany({

      include: {
        product: true
      },

      orderBy: {
        createdAt: 'desc'
      }

    });

    return Response.json(losses);

  } catch (error) {

    console.error(
      'Erro ao carregar perdas:',
      error
    );

    return Response.json(
      {
        error: 'Erro ao carregar perdas'
      },
      {
        status: 500
      }
    );

  }

}


export async function POST(req) {

  try {

    const data = await req.json();

    const productId =
      Number(data.productId);

    const quantity =
      Number(data.quantity);

    const type =
      data.type;

    const reason =
      data.reason || null;


    if (!productId) {

      return Response.json(
        {
          error: 'Produto obrigatório.'
        },
        {
          status: 400
        }
      );

    }


    if (!quantity || quantity <= 0) {

      return Response.json(
        {
          error: 'Quantidade inválida.'
        },
        {
          status: 400
        }
      );

    }


    const allowedTypes = [
      'ESTRAGADO',
      'PERDIDO',
      'USO_INTERNO'
    ];


    if (!allowedTypes.includes(type)) {

      return Response.json(
        {
          error: 'Tipo de perda inválido.'
        },
        {
          status: 400
        }
      );

    }


    const product =
      await prisma.product.findUnique({

        where: {
          id: productId
        }

      });


    if (!product) {

      return Response.json(
        {
          error: 'Produto não encontrado.'
        },
        {
          status: 404
        }
      );

    }


    if (quantity > product.stock) {

      return Response.json(
        {
          error:
            `Stock insuficiente. Existem apenas ${product.stock} unidade(s).`
        },
        {
          status: 400
        }
      );

    }


    const costPrice =
      Number(product.costPrice || 0);


    const total =
      costPrice * quantity;


    const result =
      await prisma.$transaction(
        async (tx) => {

          const loss =
            await tx.productLoss.create({

              data: {

                productId,

                type,

                quantity,

                costPrice,

                total,

                reason

              },

              include: {

                product: true

              }

            });


          await tx.product.update({

            where: {
              id: productId
            },

            data: {

              stock: {
                decrement: quantity
              }

            }

          });


          return loss;

        }
      );


    return Response.json(result);


  } catch (error) {

    console.error(
      'Erro ao registar perda:',
      error
    );


    return Response.json(
      {
        error: 'Erro ao registar perda.'
      },
      {
        status: 500
      }
    );

  }

}
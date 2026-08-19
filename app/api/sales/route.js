import { prisma } from '../../lib/prisma';


// ======================================================
// UNIDADES
// ======================================================

const DECIMAL_UNITS = [
  'KG',
  'G',
  'L',
  'ML'
];

const INTEGER_UNITS = [
  'UN',
  'CX'
];


// ======================================================
// LISTAR VENDAS
// ======================================================

export async function GET() {

  try {

    const sales =
      await prisma.sale.findMany({

        orderBy: {
          createdAt: 'desc'
        }

      });


    return Response.json(
      sales
    );


  } catch (error) {

    console.error(
      'Erro ao carregar vendas:',
      error
    );


    return Response.json(

      {
        error:
          'Erro ao carregar vendas'
      },

      {
        status: 500
      }

    );

  }

}


// ======================================================
// REGISTAR VENDA
// ======================================================

export async function POST(req) {

  try {

    const {
      product,
      quantity,
      amount,
      discount,
      paymentMethod
    } = await req.json();


    // ==================================================
    // VALIDAR PRODUTO
    // ==================================================

    if (
      !product ||
      !String(product).trim()
    ) {

      return Response.json(

        {
          error:
            'Produto é obrigatório.'
        },

        {
          status: 400
        }

      );

    }


    const productName =
      String(product).trim();


    // ==================================================
    // PROCURAR PRODUTO
    // ==================================================

    const productData =
      await prisma.product.findFirst({

        where: {

          name:
            productName

        }

      });


    if (!productData) {

      return Response.json(

        {
          error:
            'Produto não encontrado.'
        },

        {
          status: 404
        }

      );

    }


    // ==================================================
    // UNIDADE DO PRODUTO
    // ==================================================

    const unit =
      String(
        productData.unit || 'UN'
      )
        .trim()
        .toUpperCase();


    // ==================================================
    // QUANTIDADE
    // ==================================================

    const saleQuantity =
      Number(
        String(quantity)
          .replace(',', '.')
      );


    if (
      !Number.isFinite(
        saleQuantity
      ) ||
      saleQuantity <= 0
    ) {

      return Response.json(

        {
          error:
            'Quantidade de venda inválida.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // VALIDAR QUANTIDADE PARA UN / CX
    // ==================================================

    if (
      INTEGER_UNITS.includes(unit) &&
      !Number.isInteger(
        saleQuantity
      )
    ) {

      return Response.json(

        {
          error:
            `O produto ${productName} é vendido em ${unit}. A quantidade deve ser um número inteiro.`
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // STOCK
    // ==================================================

    const currentStock =
      Number(
        productData.stock || 0
      );


    if (
      currentStock <= 0
    ) {

      return Response.json(

        {
          error:
            `Não há ${unit} disponível em stock.`
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // VERIFICAR STOCK SUFICIENTE
    // ==================================================

    if (
      saleQuantity >
      currentStock
    ) {

      return Response.json(

        {
          error:
            `Stock insuficiente. Existem apenas ${currentStock} ${unit} em stock.`
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // PREÇO
    // ==================================================

    const unitPrice =
      Number(
        productData.price || 0
      );


    if (
      !Number.isFinite(
        unitPrice
      ) ||
      unitPrice < 0
    ) {

      return Response.json(

        {
          error:
            'Preço do produto inválido.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // SUBTOTAL
    // ==================================================

    const subtotal =
      unitPrice *
      saleQuantity;


    // ==================================================
    // DESCONTO
    // ==================================================

    const saleDiscount =
      Number(
        String(
          discount || 0
        ).replace(',', '.')
      );


    if (
      !Number.isFinite(
        saleDiscount
      ) ||
      saleDiscount < 0
    ) {

      return Response.json(

        {
          error:
            'O desconto não pode ser negativo.'
        },

        {
          status: 400
        }

      );

    }


    if (
      saleDiscount >
      subtotal
    ) {

      return Response.json(

        {
          error:
            'O desconto não pode ser maior que o valor da venda.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // TOTAL FINAL
    // ==================================================

    const finalAmount =
      subtotal -
      saleDiscount;


    // ==================================================
    // FORMA DE PAGAMENTO
    // ==================================================

    const validPaymentMethods = [

      'Dinheiro',

      'Cartão',

      'M-Pesa',

      'e-Mola',

      'Transferência bancária'

    ];


    const selectedPaymentMethod =
      paymentMethod ||
      'Dinheiro';


    if (
      !validPaymentMethods.includes(
        selectedPaymentMethod
      )
    ) {

      return Response.json(

        {
          error:
            'Forma de pagamento inválida.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // CUSTO
    // ==================================================

    const costPrice =
      Number(
        productData.costPrice || 0
      );


    const totalCost =
      costPrice *
      saleQuantity;


    // ==================================================
    // LUCRO
    // ==================================================

    const profit =
      finalAmount -
      totalCost;


    // ==================================================
    // TRANSAÇÃO
    // ==================================================

    const result =
      await prisma.$transaction(

        async (tx) => {


          // --------------------------------------------
          // VERIFICAR STOCK NOVAMENTE
          // --------------------------------------------

          const currentProduct =
            await tx.product.findUnique({

              where: {
                id:
                  productData.id
              }

            });


          if (!currentProduct) {

            throw new Error(
              'Produto não encontrado.'
            );

          }


          const latestStock =
            Number(
              currentProduct.stock || 0
            );


          if (
            saleQuantity >
            latestStock
          ) {

            throw new Error(
              `Stock insuficiente. Existem apenas ${latestStock} ${unit} em stock.`
            );

          }


          // --------------------------------------------
          // CRIAR VENDA
          // --------------------------------------------

          const sale =
            await tx.sale.create({

              data: {

                product:
                  productName,

                productId:
                  productData.id,

                quantity:
                  saleQuantity,

                amount:
                  finalAmount,

                discount:
                  saleDiscount,

                profit,

                cancelled:
                  false,

                paymentMethod:
                  selectedPaymentMethod

              }

            });


          // --------------------------------------------
          // ATUALIZAR STOCK
          // --------------------------------------------

          const updatedProduct =
            await tx.product.update({

              where: {

                id:
                  productData.id

              },

              data: {

                stock: {

                  decrement:
                    saleQuantity

                },

                soldQty: {

                  increment:
                    saleQuantity

                }

              }

            });


          return {

            sale,

            updatedProduct

          };

        }

      );


    // ==================================================
    // RESPOSTA
    // ==================================================

    return Response.json({

      ...result.sale,

      subtotal,

      discount:
        saleDiscount,

      finalAmount,

      profit,

      paymentMethod:
        selectedPaymentMethod,

      unit,

      quantity:
        saleQuantity,

      remainingStock:
        result.updatedProduct.stock

    });


  } catch (error) {

    console.error(
      'Erro ao registar venda:',
      error
    );


    return Response.json(

      {
        error:
          error?.message ||
          'Erro ao registar venda.'
      },

      {
        status: 500
      }

    );

  }

}


// ======================================================
// DEVOLVER / CANCELAR VENDA
// ======================================================

export async function DELETE(req) {

  try {

    const data =
      await req.json();


    const saleId =
      Number(data.id);


    // ==================================================
    // VALIDAR ID
    // ==================================================

    if (
      !saleId
    ) {

      return Response.json(

        {
          error:
            'ID da venda inválido.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // PROCURAR VENDA
    // ==================================================

    const sale =
      await prisma.sale.findUnique({

        where: {

          id:
            saleId

        }

      });


    if (!sale) {

      return Response.json(

        {
          error:
            'Venda não encontrada.'
        },

        {
          status: 404
        }

      );

    }


    // ==================================================
    // VERIFICAR SE JÁ FOI DEVOLVIDA
    // ==================================================

    if (
      sale.cancelled
    ) {

      return Response.json(

        {
          error:
            'Esta venda já foi cancelada/devolvida.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // VERIFICAR PRODUTO
    // ==================================================

    if (
      !sale.productId
    ) {

      return Response.json(

        {
          error:
            'Esta venda não possui produto associado.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // TRANSAÇÃO DA DEVOLUÇÃO
    // ==================================================

    const result =
      await prisma.$transaction(

        async (tx) => {


          // --------------------------------------------
          // DEVOLVER AO STOCK
          // --------------------------------------------

          const product =
            await tx.product.update({

              where: {

                id:
                  sale.productId

              },

              data: {

                stock: {

                  increment:
                    sale.quantity

                },

                soldQty: {

                  decrement:
                    sale.quantity

                }

              }

            });


          // --------------------------------------------
          // MARCAR VENDA COMO CANCELADA
          // --------------------------------------------

          const cancelledSale =
            await tx.sale.update({

              where: {

                id:
                  sale.id

              },

              data: {

                cancelled:
                  true

              }

            });


          return {

            sale:
              cancelledSale,

            product

          };

        }

      );


    // ==================================================
    // RESPOSTA
    // ==================================================

    return Response.json({

      success:
        true,

      message:
        'Venda cancelada e produto devolvido ao stock.',

      sale:
        result.sale,

      remainingStock:
        result.product.stock

    });


  } catch (error) {

    console.error(
      'Erro ao cancelar venda:',
      error
    );


    return Response.json(

      {
        error:
          error?.message ||
          'Erro ao cancelar/devolver venda.'
      },

      {
        status: 500
      }

    );

  }

}
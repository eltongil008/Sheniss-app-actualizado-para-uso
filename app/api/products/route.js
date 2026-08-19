import { prisma } from '../../lib/prisma';


// ======================================================
// UNIDADES PERMITIDAS
// ======================================================

const ALLOWED_UNITS = [
  'UN',
  'KG',
  'G',
  'L',
  'ML',
  'CX'
];


// ======================================================
// LISTAR PRODUTOS
// ======================================================

export async function GET() {

  try {

    const products =
      await prisma.product.findMany({

        orderBy: {
          name: 'asc'
        }

      });


    return Response.json(
      products
    );


  } catch (error) {

    console.error(
      'Erro ao carregar produtos:',
      error
    );


    return Response.json(

      {
        error:
          'Erro ao carregar produtos'
      },

      {
        status: 500
      }

    );

  }

}


// ======================================================
// CADASTRAR PRODUTO
// ======================================================

export async function POST(req) {

  try {

    const data =
      await req.json();


    // ==================================================
    // VALIDAR NOME
    // ==================================================

    if (
      !data.name ||
      !String(data.name).trim()
    ) {

      return Response.json(

        {
          error:
            'O nome do produto é obrigatório.'
        },

        {
          status: 400
        }

      );

    }


    const name =
      String(data.name).trim();


    // ==================================================
    // VERIFICAR SE JÁ EXISTE
    // ==================================================

    const existingProduct =
      await prisma.product.findFirst({

        where: {

          name

        }

      });


    if (existingProduct) {

      return Response.json(

        {
          error:
            'Já existe um produto com este nome'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // PREÇO DE VENDA
    // ==================================================

    const price =
      Number(data.price);


    if (
      !Number.isFinite(price) ||
      price < 0
    ) {

      return Response.json(

        {
          error:
            'Preço de venda inválido.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // PREÇO DE CUSTO
    // ==================================================

    const costPrice =
      Number(data.costPrice);


    if (
      !Number.isFinite(costPrice) ||
      costPrice < 0
    ) {

      return Response.json(

        {
          error:
            'Preço de custo inválido.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // STOCK
    // ==================================================

    const stock =
      Number(data.stock);


    if (
      !Number.isFinite(stock) ||
      stock < 0
    ) {

      return Response.json(

        {
          error:
            'Stock inválido.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // UNIDADE DE VENDA
    // ==================================================

    const unit =
      String(
        data.unit || 'UN'
      )
        .trim()
        .toUpperCase();


    if (
      !ALLOWED_UNITS.includes(unit)
    ) {

      return Response.json(

        {
          error:
            'Unidade inválida. Escolha UN, KG, G, L, ML ou CX.'
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // REGRAS PARA UNIDADE
    // ======================================================

    // Produtos vendidos por unidade/caixa
    // devem utilizar quantidades inteiras.

    if (
      (unit === 'UN' || unit === 'CX') &&
      !Number.isInteger(stock)
    ) {

      return Response.json(

        {
          error:
            `O stock do produto vendido em ${unit} deve ser um número inteiro.`
        },

        {
          status: 400
        }

      );

    }


    // ==================================================
    // DATA DE VALIDADE
    // ==================================================

    let expiryDate = null;


    if (
      data.expiryDate &&
      String(data.expiryDate).trim() !== ''
    ) {

      const parsedDate =
        new Date(
          `${String(data.expiryDate).trim()}T00:00:00`
        );


      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {

        return Response.json(

          {
            error:
              'Data de validade inválida.'
          },

          {
            status: 400
          }

        );

      }


      expiryDate =
        parsedDate;

    }


    // ==================================================
    // CRIAR PRODUTO
    // ======================================================

    const product =
      await prisma.product.create({

        data: {

          name,

          price,

          costPrice,

          stock,

          soldQty: 0,

          unit,

          expiryDate

        }

      });


    // ==================================================
    // RESPOSTA
    // ======================================================

    return Response.json(

      product,

      {
        status: 201
      }

    );


  } catch (error) {

    console.error(
      'Erro ao criar produto:',
      error
    );


    return Response.json(

      {
        error:
          'Erro ao criar produto'
      },

      {
        status: 500
      }

    );

  }

}
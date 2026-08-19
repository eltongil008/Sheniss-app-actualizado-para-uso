import { prisma } from '../../../lib/prisma';


// ✏️ ALTERAR PREÇO / 📦 ATUALIZAR STOCK / 🛒 REGISTAR VENDA
export async function PATCH(req, context) {

  const { params } = context;

  const { id } = await params;

  const productId = Number(id);


  if (!productId) {
    return Response.json(
      {
        error: 'ID inválido'
      },
      {
        status: 400
      }
    );
  }


  try {

    const body = await req.json();


    const data = {};



    // 💰 ALTERAR PREÇO
    if (body.price !== undefined) {

      const price = Number(body.price);


      if (isNaN(price) || price < 0) {

        return Response.json(
          {
            error: 'Preço inválido'
          },
          {
            status: 400
          }
        );

      }


      data.price = price;

    }



    // 📦 ATUALIZAR STOCK
    if (body.stock !== undefined) {

      const stock = Number(body.stock);


      if (isNaN(stock) || stock < 0) {

        return Response.json(
          {
            error: 'Stock inválido'
          },
          {
            status: 400
          }
        );

      }


      data.stock = stock;

    }




    // 🛒 ATUALIZAR QUANTIDADE VENDIDA
    if (body.soldQty !== undefined) {

      const soldQty = Number(body.soldQty);


      if (isNaN(soldQty) || soldQty < 0) {

        return Response.json(
          {
            error: 'Quantidade vendida inválida'
          },
          {
            status: 400
          }
        );

      }


      data.soldQty = soldQty;

    }




    const product = await prisma.product.update({

      where: {
        id: productId
      },


      data

    });



    return Response.json(product);



  } catch(error) {

    console.log(error);


    return Response.json(
      {
        error: 'Erro ao atualizar produto'
      },
      {
        status: 500
      }
    );

  }

}




// 🗑 ELIMINAR PRODUTO
export async function DELETE(req, context) {

  const { params } = context;

  const { id } = await params;

  const productId = Number(id);



  if (!productId) {

    return Response.json(
      {
        error: 'ID inválido'
      },
      {
        status: 400
      }
    );

  }



  try {


    await prisma.product.delete({

      where: {
        id: productId
      }

    });



    return Response.json({

      success: true

    });



  } catch(error) {


    console.log(error);



    return Response.json(
      {
        error: 'Erro ao eliminar produto'
      },
      {
        status: 500
      }
    );

  }

}
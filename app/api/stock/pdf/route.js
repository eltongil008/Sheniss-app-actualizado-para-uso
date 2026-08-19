export const runtime = 'nodejs';

import { prisma } from '../../../lib/prisma';
import PDFDocument from 'pdfkit/js/pdfkit.standalone';


export async function GET() {

  try {


    const products = await prisma.product.findMany({

      orderBy:{
        name:'asc'
      }

    });





    const doc = new PDFDocument({

      margin:40

    });




    const chunks = [];



    doc.on(
      'data',
      (chunk)=>chunks.push(chunk)
    );





    const pdfPromise = new Promise((resolve)=>{

      doc.on(
        'end',
        ()=>resolve(Buffer.concat(chunks))
      );

    });








    // TÍTULO

    doc
    .fontSize(20)
    .text(
      'Relatório de Stock',
      {
        align:'center'
      }
    );



    doc.moveDown();




    doc
    .fontSize(12)
    .text(
      `Data: ${new Date().toLocaleString()}`
    );



    doc.moveDown();








    let totalStock = 0;

    let totalVendidos = 0;









    products.forEach((p)=>{


      totalStock += p.stock || 0;


      totalVendidos += p.soldQty || 0;






      doc
      .fontSize(12)
      .text(
`
Produto: ${p.name}

Preço: ${p.price} MZN

Stock atual: ${p.stock}

Vendidos: ${p.soldQty || 0}

--------------------------------
`
      );



    });











    doc.moveDown();




    doc
    .fontSize(14)
    .text(
`
TOTAL PRODUTOS: ${products.length}

TOTAL STOCK: ${totalStock}

TOTAL VENDIDOS: ${totalVendidos}
`
    );







    doc.end();








    const pdfBuffer = await pdfPromise;








    return new Response(
      pdfBuffer,
      {

        headers:{

          'Content-Type':
          'application/pdf',


          'Content-Disposition':
          'inline; filename=stock.pdf'

        }

      }
    );









  } catch(error){



    console.log(
      'Erro ao gerar PDF:',
      error
    );



    return Response.json(

      {
        error:'Erro ao gerar PDF'
      },

      {
        status:500
      }

    );

  }

}
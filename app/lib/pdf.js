import jsPDF from 'jspdf';


// ======================================================
// RELATÓRIO DE VENDAS
// ======================================================

export const generatePDF = (sales, total) => {

  if (typeof window === 'undefined') return;

  const doc = new jsPDF();

  doc.text(
    'Mundo doce da Shenisy Ei',
    20,
    20
  );

  doc.text(
    `Total vendido: ${total} MZN`,
    20,
    35
  );

  let y = 50;

  sales.forEach((s) => {

    doc.text(
      `${s.product} - ${s.amount} MZN`,
      20,
      y
    );

    y += 10;

  });

  doc.save(
    'relatorio-vendas.pdf'
  );

};



// ======================================================
// RECIBO DE VENDA
// ======================================================

export const generateReceipt = (
  sale,
  product
) => {

  if (
    typeof window === 'undefined'
  ) {
    return;
  }


  // ======================================================
  // CONFIGURAÇÃO
  // ======================================================

  const width = 80;

  const height = 180;


  const doc = new jsPDF({

    unit: 'mm',

    format: [
      width,
      height
    ]

  });


  // ======================================================
  // DADOS
  // ======================================================

  const saleId =
    sale?.id || '---';


  const quantity =
    Number(
      sale?.quantity || 0
    );


  const amount =
    Number(
      sale?.amount || 0
    );


  const discount =
    Number(
      sale?.discount || 0
    );


  const subtotal =
    amount + discount;


  const costPrice =
    Number(
      product?.costPrice || 0
    );


  const salePrice =
    Number(
      product?.price || 0
    );


  const totalCost =
    costPrice * quantity;


  const profit =
    Number(
      sale?.profit ??
      (amount - totalCost)
    );


  const now =
    new Date();


  const date =
    now.toLocaleDateString(
      'pt-PT'
    );


  const time =
    now.toLocaleTimeString(
      'pt-PT'
    );


  let y = 10;


  // ======================================================
  // CABEÇALHO
  // ======================================================

  doc.setFontSize(13);

  doc.setFont(
    undefined,
    'bold'
  );


  doc.text(

    'Mundo doce da Shenisy Ei',

    width / 2,

    y,

    {
      align: 'center'
    }

  );


  y += 6;


  doc.setFontSize(8);

  doc.setFont(
    undefined,
    'normal'
  );


  doc.text(

    'Bairro 7, em frente ao campo complexo',

    width / 2,

    y,

    {
      align: 'center'
    }

  );


  y += 4;


  doc.text(

    'Antiga paragem Coca-Cola',

    width / 2,

    y,

    {
      align: 'center'
    }

  );


  y += 4;


  doc.text(

    'Telefone: 84/875490479',

    width / 2,

    y,

    {
      align: 'center'
    }

  );


  y += 6;


  doc.line(
    5,
    y,
    75,
    y
  );


  // ======================================================
  // INFORMAÇÕES DA VENDA
  // ======================================================

  y += 6;


  doc.setFont(
    undefined,
    'bold'
  );


  doc.text(

    `RECIBO Nº: ${saleId}`,

    5,

    y

  );


  y += 5;


  doc.setFont(
    undefined,
    'normal'
  );


  doc.text(

    `Data: ${date}`,

    5,

    y

  );


  y += 4;


  doc.text(

    `Hora: ${time}`,

    5,

    y

  );


  y += 6;


  doc.line(
    5,
    y,
    75,
    y
  );


  // ======================================================
  // PRODUTO
  // ======================================================

  y += 6;


  doc.setFont(
    undefined,
    'bold'
  );


  doc.text(
    'PRODUTO',
    5,
    y
  );


  y += 5;


  doc.setFont(
    undefined,
    'normal'
  );


  const productName =
    product?.name ||
    sale?.product ||
    'Produto';


  const productLines =
    doc.splitTextToSize(

      productName,

      70

    );


  doc.text(

    productLines,

    5,

    y

  );


  y +=
    productLines.length * 4;


  y += 3;


  doc.text(

    `Quantidade: ${quantity}`,

    5,

    y

  );


  y += 5;


  doc.text(

    `Preço unitário: ${salePrice.toLocaleString()} MZN`,

    5,

    y

  );


  y += 6;


  doc.line(
    5,
    y,
    75,
    y
  );


  // ======================================================
  // VALORES
  // ======================================================

  y += 7;


  doc.setFontSize(9);

  doc.setFont(
    undefined,
    'normal'
  );


  doc.text(
    'Subtotal:',
    5,
    y
  );


  doc.text(

    `${subtotal.toLocaleString()} MZN`,

    75,

    y,

    {
      align: 'right'
    }

  );


  y += 5;


  doc.text(
    'Desconto:',
    5,
    y
  );


  doc.text(

    `${discount.toLocaleString()} MZN`,

    75,

    y,

    {
      align: 'right'
    }

  );


  y += 6;


  doc.line(
    5,
    y,
    75,
    y
  );


  // ======================================================
  // TOTAL
  // ======================================================

  y += 7;


  doc.setFontSize(12);

  doc.setFont(
    undefined,
    'bold'
  );


  doc.text(
    'TOTAL:',
    5,
    y
  );


  doc.text(

    `${amount.toLocaleString()} MZN`,

    75,

    y,

    {
      align: 'right'
    }

  );


  // ======================================================
  // LUCRO
  // ======================================================

  y += 7;


  doc.setFontSize(8);

  doc.setFont(
    undefined,
    'normal'
  );


  doc.text(

    `Lucro: ${profit.toLocaleString()} MZN`,

    5,

    y

  );


  y += 8;


  doc.line(
    5,
    y,
    75,
    y
  );


  // ======================================================
  // AGRADECIMENTO
  // ======================================================

  y += 7;


  doc.setFont(
    undefined,
    'bold'
  );


  doc.text(

    'Obrigado pela sua compra!',

    width / 2,

    y,

    {
      align: 'center'
    }

  );


  y += 5;


  doc.setFont(
    undefined,
    'normal'
  );


  doc.text(

    'Volte sempre.',

    width / 2,

    y,

    {
      align: 'center'
    }

  );


  // ======================================================
  // IMPRESSÃO
  // ======================================================

  doc.autoPrint();


  const blob =
    doc.output('blob');


  const blobUrl =
    URL.createObjectURL(
      blob
    );


  const printWindow =
    window.open(
      blobUrl,
      '_blank'
    );


  if (!printWindow) {

    URL.revokeObjectURL(
      blobUrl
    );


    alert(

      'O navegador bloqueou a abertura do recibo. Permita pop-ups para imprimir.'

    );


    return;

  }


  // Liberar o URL depois
  // de o recibo ser aberto

  setTimeout(() => {

    URL.revokeObjectURL(
      blobUrl
    );

  }, 60000);

};
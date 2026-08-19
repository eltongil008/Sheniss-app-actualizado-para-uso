'use client';

import { useEffect, useState } from 'react';

import ProductForm from './ProductForm';
import ProductList from './ProductList';
import SalesHistory from './SalesHistory';

import { styles } from '../styles/styles';
import { generatePDF, generateReceipt } from '../lib/pdf';

const DECIMAL_UNITS = ['KG', 'G', 'L', 'ML'];
const INTEGER_UNITS = ['UN', 'CX'];

const formatQuantity = (value) => {
  const number = Number(value || 0);
  if (!Number.isFinite(number)) return '0';
  return number.toLocaleString('pt-PT', {
    maximumFractionDigits: 3
  });
};

const isIntegerUnit = (unit) =>
  INTEGER_UNITS.includes(String(unit || 'UN').toUpperCase());

const parseDecimal = (value) => {
  const normalized = String(value ?? '')
    .trim()
    .replace(',', '.');

  if (normalized === '') return 0;

  const number = Number(normalized);

  return Number.isFinite(number) ? number : NaN;
};



export default function Dashboard() {


  const [form,setForm] = useState({

    name:'',
    price:'',
    costPrice:'',
    stock:'',
    unit:'UN',
    expiryDate:''

  });



  const [products,setProducts] = useState([]);


  const [sales,setSales] = useState([]);




  // ==========================
  // SEARCH PREMIUM
  // ==========================


  const [searchTerm,setSearchTerm] = useState('');

  const [searchProduct,setSearchProduct] = useState(null);

  const [searchPrice,setSearchPrice] = useState('');






  const [showSale,setShowSale] = useState(false);


  const [selectedProduct,setSelectedProduct] = useState(null);


  const [qty,setQty] = useState(1);

  const [discount,setDiscount] = useState(0);

  const [paymentMethod,setPaymentMethod] = useState('Dinheiro');









  // ⭐ ÚLTIMOS 3 PRODUTOS


  const latestProducts = [...products]

    .sort((a,b)=> b.id - a.id)

    .slice(0,3);


  const today = new Date();

  const expiryAlerts = products.filter((product) => {

    if (!product.expiryDate) return false;

    const expiry = new Date(product.expiryDate);
    if (Number.isNaN(expiry.getTime())) return false;

    const diffDays =
      Math.ceil(
        (expiry.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
      );

    return diffDays <= 30;

  });









  // ==========================
  // LOAD PRODUCTS
  // ==========================


  useEffect(()=>{


    const load = async()=>{


      try{


        const res = await fetch('/api/products');


        const data = await res.json();


        setProducts(data);


        const salesRes = await fetch('/api/sales');


        const salesData = await salesRes.json();


        if(Array.isArray(salesData)){

          setSales(salesData);

        }



      }catch(error){


        console.log(

          'Erro ao carregar produtos:',

          error

        );


      }


    };



    load();



  },[]);









  // ==========================
  // SEARCH EM TEMPO REAL
  // ==========================


  useEffect(()=>{


    if(!searchTerm.trim()){


      setSearchProduct(null);

      setSearchPrice('');

      return;


    }





    const result = products.find(product =>



      product.name

      .toLowerCase()

      .includes(

        searchTerm.toLowerCase()

      )



    );





    if(result){


      setSearchProduct(result);


      setSearchPrice(result.price);



    }else{


      setSearchProduct(null);


      setSearchPrice('');

    }



  },[searchTerm,products]);












  // ==========================
  // LOGOUT
  // ==========================


  const handleLogout = async()=>{

    try {

      await fetch('/api/logout',{
        method:'POST',
        credentials:'include',
        cache:'no-store'
      });

    } catch(error) {

      console.error('Erro ao fazer logout:',error);

    } finally {

      window.location.replace('/login');

    }

  };









  // ==========================
  // ADD PRODUCT
  // ==========================


  const handleAddProduct = async()=>{


    if(

      !form.name ||

      !form.price ||

      !form.costPrice ||

      !form.stock

    )

      return;






    const res = await fetch('/api/products',{


      method:'POST',


      headers:{


        'Content-Type':'application/json'


      },


      body:JSON.stringify(form)



    });







    const result = await res.json();







    if(!res.ok){


      throw new Error(


        result.error ||


        'Erro ao criar produto'


      );


    }








    setProducts(prev=>[


      ...prev,

      result


    ]);







    setForm({

      name:'',
      price:'',
      costPrice:'',
      stock:'',
      unit: form.unit || 'UN',
      expiryDate: form.expiryDate || ''

    });



  };









  // ==========================
  // DELETE
  // ==========================


  const remove = async(id)=>{


    await fetch(`/api/products/${id}`,{


      method:'DELETE'


    });






    setProducts(prev=>


      prev.filter(


        p=>p.id !== id


      )


    );



  };









  // ==========================
  // UPDATE PRICE
  // ==========================


  const handleUpdatePrice = async(id,value)=>{


    const price = Number(value);




    if(

      isNaN(price) ||

      price < 0

    )

    return;









    const res = await fetch(


      `/api/products/${id}`,

      {


        method:'PATCH',


        headers:{


          'Content-Type':'application/json'


        },


        body:JSON.stringify({


          price


        })


      }


    );








    const updated = await res.json();









    setProducts(prev=>


      prev.map(p=>


        p.id === id


        ?


        updated


        :


        p


      )


    );







    if(


      searchProduct &&


      searchProduct.id === id

    ){


      setSearchProduct(updated);


      setSearchPrice(updated.price);



    }



  };












  // ==========================
  // VENDER PRODUTO
  // ==========================


  const sell = (id)=>{


    const product = products.find(


      p=>p.id===id


    );






    if(


      !product ||


      product.stock <=0

    ){


      alert('Produto sem stock');


      return;


    }






    setSelectedProduct(product);


    setQty(1);


    setShowSale(true);



  };









  // ==========================
  // CONFIRMAR VENDA
  // ==========================

  const confirmSale = async()=>{

    const unit =
      String(selectedProduct?.unit || 'UN')
        .trim()
        .toUpperCase();

    const quantity = parseDecimal(qty);

    const saleDiscount = parseDecimal(discount);


    if(
      !selectedProduct ||
      !Number.isFinite(quantity) ||
      quantity <= 0
    ){

      alert('Informe uma quantidade válida.');

      return;

    }


    if(
      isIntegerUnit(unit) &&
      !Number.isInteger(quantity)
    ){

      alert(
        `O produto é vendido em ${unit}. Informe uma quantidade inteira.`
      );

      return;

    }


    if(
      quantity >
      Number(selectedProduct.stock || 0)
    ){

      alert(
        `Stock insuficiente. Existem apenas ${formatQuantity(selectedProduct.stock)} ${unit}.`
      );

      return;

    }


    if(
      !Number.isFinite(saleDiscount) ||
      saleDiscount < 0
    ){

      alert('Desconto inválido.');

      return;

    }


    const subtotal =
      Number(selectedProduct.price || 0) *
      quantity;


    if(
      saleDiscount >
      subtotal
    ){

      alert(
        'O desconto não pode ser maior que o valor da venda.'
      );

      return;

    }


    try {

      const res =
        await fetch('/api/sales',{

          method:'POST',

          headers:{
            'Content-Type':'application/json'
          },

          body:JSON.stringify({

            product:
              selectedProduct.name,

            quantity,

            discount:
              saleDiscount,

            paymentMethod

          })

        });


      const sale =
        await res.json();


      if(!res.ok){

        alert(
          sale.error ||
          'Erro ao realizar venda'
        );

        return;

      }


      setProducts(prev=>

        prev.map(p=>

          p.id === selectedProduct.id

            ? {

                ...p,

                stock:
                  Number(
                    sale.remainingStock ??
                    (
                      Number(p.stock || 0) -
                      quantity
                    )
                  ),

                soldQty:
                  Number(p.soldQty || 0) +
                  quantity

              }

            :

            p

        )

      );


      setSales(prev=>
        [sale,...prev]
      );


      generateReceipt(
        sale,
        selectedProduct
      );


      setShowSale(false);

      setSelectedProduct(null);

      setQty(1);

      setDiscount(0);

      setPaymentMethod('Dinheiro');


    } catch(error) {

      console.error(
        'Erro ao realizar venda:',
        error
      );

      alert(
        'Não foi possível realizar a venda.'
      );

    }

  };



  // ==========================
  // DADOS DE VENDAS
  // ==========================


  const safeSales = Array.isArray(sales)

    ?

    sales

    :

    [];







  const total = safeSales.reduce(


    (a,s)=>

      a + Number(s.amount || 0),


    0


  );








  // ==========================
  // LUCRO TOTAL
  // ==========================


  const totalProfit = safeSales.reduce(


    (a,s)=>{


      if(typeof s.profit === 'number'){

        return a + Number(s.profit);

      }


      const product = products.find(

        p =>

          p.id === s.productId ||

          p.name === s.product

      );


      if(!product){

        return a;

      }


      return a +

        (

          (

            Number(product.price) -

            Number(product.costPrice || 0)

          )

          *

          Number(s.quantity || 0)

        );


    },


    0


  );







  // ==========================
  // LUCRO POR PRODUTO
  // ==========================


  const productProfits = products.map(product => ({


    ...product,


    profit:


      (

        Number(product.price) -

        Number(product.costPrice || 0)

      )

      *

      Number(product.soldQty || 0)


  }));







  // ==========================
  // PRODUTOS MAIS VENDIDOS
  // ==========================


  const bestSellingProducts = [...products]

    .sort(

      (a,b) =>

        Number(b.soldQty || 0) -

        Number(a.soldQty || 0)

    )

    .slice(0,5);







  // ==========================
  // PRODUTOS MENOS VENDIDOS
  // ==========================


  const leastSellingProducts = [...products]

    .sort(

      (a,b) =>

        Number(a.soldQty || 0) -

        Number(b.soldQty || 0)

    )

    .slice(0,5);







  // ==========================
  // RENDER
  // ==========================


  return (


    <main


      style={{



        padding:25,



        minHeight:'100vh',



        background:



        'linear-gradient(135deg,#0f172a,#1e293b,#020617)',



        color:'#fff',



        fontFamily:'Arial'



      }}


    >









      {/* HEADER */}



      <div


        style={{



          display:'flex',



          justifyContent:'space-between',



          alignItems:'center',



          marginBottom:30,



          padding:20,



          borderRadius:20,



          background:



          'rgba(255,255,255,0.05)',



          boxShadow:



          '0 10px 30px rgba(0,0,0,.3)'



        }}



      >






        <h1


          style={{



            margin:0,



            fontSize:28



          }}


        >

          🏪 Sistema POS Premium

        </h1>









        <div


          style={{



            display:'flex',



            gap:12



          }}


        >








          <button


            onClick={()=>



              window.location.href='/stock'



            }


            style={{



              padding:'12px 20px',



              borderRadius:12,



              border:'none',



              cursor:'pointer',



              background:



              'linear-gradient(135deg,#2563eb,#1d4ed8)',



              color:'#fff',



              fontWeight:'bold'



            }}


          >

            📦 Ver Stock

          </button>









          <button

            onClick={() => {

              window.location.href = '/fornecedores';

            }}

            style={{

              padding:'12px 20px',

              borderRadius:12,

              border:'none',

              cursor:'pointer',

              background:
              'linear-gradient(135deg,#7c3aed,#5b21b6)',

              color:'#fff',

              fontWeight:'bold'

            }}

          >

            🏢 Fornecedores

          </button>

          <button

            onClick={() => {

              window.location.href = '/perdas';

            }}

            style={{

              padding:'12px 20px',

              borderRadius:12,

              border:'none',

              cursor:'pointer',

              background:
              'linear-gradient(135deg,#ef4444,#b91c1c)',

              color:'#fff',

              fontWeight:'bold'

            }}

          >

            📉 Perdas

          </button>




          <button


            onClick={handleLogout}


            style={{



              padding:'12px 20px',



              borderRadius:12,



              border:'none',



              cursor:'pointer',



              background:



              'linear-gradient(135deg,#ef4444,#991b1b)',



              color:'#fff',



              fontWeight:'bold'



            }}


          >

            🚪 Logout

          </button>









        </div>



      </div>


      {/* ==========================
      CARDS
      ========================== */}



      <div


        style={{



          display:'grid',



          gridTemplateColumns:



          'repeat(auto-fit,minmax(220px,1fr))',



          gap:20,



          marginBottom:30



        }}


      >



        <div style={styles.card}>


          <h3>

            💰 Total Vendas

          </h3>



          <p>

            {total.toLocaleString()} MZN

          </p>


        </div>









        <div style={styles.card}>


          <h3>

            📈 Lucro Total

          </h3>



          <p>

            {totalProfit.toLocaleString()} MZN

          </p>


        </div>









        <div style={styles.card}>


          <h3>

            📦 Produtos

          </h3>



          <p>

            {products.length}

          </p>


        </div>









        <div style={styles.card}>


          <h3>

            🔄 Transações

          </h3>



          <p>

            {safeSales.length}

          </p>


        </div>


      </div>













      {/* CADASTRO */}



      <section


        style={{



          padding:20,



          marginBottom:25,



          borderRadius:20,



          background:



          'rgba(255,255,255,0.05)'



        }}


      >



        <h2>

          ➕ Cadastro de Produto

        </h2>








        <ProductForm



          form={form}



          setForm={setForm}



          addProduct={handleAddProduct}



/>





      </section>













      {/* ==========================

      SEARCH PREMIUM

      ========================== */}





      <section


        style={{



          padding:25,



          marginBottom:25,



          borderRadius:25,



          background:



          'rgba(255,255,255,0.06)',



          boxShadow:



          '0 15px 40px rgba(0,0,0,.25)'



        }}


      >



        <h2>

          🔍 Pesquisa Premium

        </h2>








        <input



          value={searchTerm}



          onChange={(e)=>



            setSearchTerm(e.target.value)



          }



          placeholder="Pesquisar produto..."



          style={{



            width:'100%',



            padding:16,



            borderRadius:15,



            border:'none',



            fontSize:16,



            outline:'none'



          }}



/>









        {searchProduct && (



          <div


            style={{



              marginTop:20,



              padding:20,



              borderRadius:20,



              background:



              'linear-gradient(135deg,#1e293b,#020617)',



              boxShadow:



              '0 10px 30px rgba(0,0,0,.4)'



            }}



          >



            <h3>

              📦 {searchProduct.name}

            </h3>






            <p>

              Stock:

              <strong>

                {' '}

                {searchProduct.stock}

              </strong>

            </p>







            <p>

              Preço atual:

              <strong>

                {' '}

                {searchProduct.price} MZN

              </strong>

            </p>



            <p>

              Preço de custo:

              <strong>

                {' '}

                {Number(

                  searchProduct.costPrice || 0

                ).toLocaleString()} MZN

              </strong>

            </p>



            <p>

              Lucro por unidade:

              <strong>

                {' '}

                {(

                  Number(searchProduct.price || 0) -

                  Number(searchProduct.costPrice || 0)

                ).toLocaleString()} MZN

              </strong>

            </p>



            <p>

              Lucro acumulado:

              <strong>

                {' '}

                {(

                  (

                    Number(searchProduct.price || 0) -

                    Number(searchProduct.costPrice || 0)

                  )

                  *

                  Number(searchProduct.soldQty || 0)

                ).toLocaleString()} MZN

              </strong>

            </p>



            <input


              type="number"


              value={searchPrice}


              onChange={(e)=>

                setSearchPrice(e.target.value)

              }


              style={{


                width:'100%',


                padding:12,


                borderRadius:12,


                marginTop:10


              }}


            />







            <button



              onClick={()=>



                handleUpdatePrice(



                  searchProduct.id,



                  searchPrice



                )



              }



              style={{



                marginTop:15,



                padding:'12px 20px',



                borderRadius:12,



                border:'none',



                cursor:'pointer',



                background:'#2563eb',



                color:'#fff',



                fontWeight:'bold'



              }}



            >



              ✏️ Alterar Preço



            </button>









            <div


              style={{



                display:'flex',



                gap:10,



                marginTop:15,



                flexWrap:'wrap'



              }}



            >








              <button



                onClick={()=>sell(searchProduct.id)}



                style={{



                  flex:1,



                  padding:12,



                  borderRadius:12,



                  border:'none',



                  background:'#16a34a',



                  color:'#fff',



                  fontWeight:'bold',



                  cursor:'pointer'



                }}



              >



                🛒 Vender



              </button>









              <button



                onClick={()=>{


                  remove(searchProduct.id);


                  setSearchTerm('');

                  setSearchProduct(null);



                }}



                style={{



                  flex:1,



                  padding:12,



                  borderRadius:12,



                  border:'none',



                  background:'#b91c1c',



                  color:'#fff',



                  fontWeight:'bold',



                  cursor:'pointer'



                }}



              >



                🗑 Apagar



              </button>









              <button



                onClick={()=>{



                  setSearchTerm('');

                  setSearchProduct(null);



                }}



                style={{



                  flex:1,



                  padding:12,



                  borderRadius:12,



                  border:'none',



                  background:'#dc2626',



                  color:'#fff',



                  fontWeight:'bold',



                  cursor:'pointer'



                }}



              >



                ❌ Cancelar



              </button>







            </div>





          </div>


        )}






      </section>









      {expiryAlerts.length > 0 && (

        <section
          style={{
            padding:20,
            marginBottom:25,
            borderRadius:20,
            background:'linear-gradient(135deg,rgba(245,158,11,.16),rgba(127,29,29,.18))',
            border:'1px solid rgba(245,158,11,.35)'
          }}
        >

          <h2 style={{marginTop:0}}>
            ⚠️ Produtos próximos da validade
          </h2>

          <div
            style={{
              display:'grid',
              gap:10,
              marginTop:15
            }}
          >

            {expiryAlerts.map(product => {

              const expiry =
                new Date(product.expiryDate);

              const diffDays =
                Math.ceil(
                  (expiry.getTime() - today.getTime()) /
                  (1000 * 60 * 60 * 24)
                );

              return (

                <div
                  key={product.id}
                  style={{
                    padding:14,
                    borderRadius:12,
                    background:'rgba(255,255,255,.06)'
                  }}
                >

                  <strong>
                    {product.name}
                  </strong>

                  <div style={{marginTop:5,color:'#fbbf24'}}>
                    Validade: {expiry.toLocaleDateString('pt-PT')}
                    {' — '}
                    {diffDays < 0
                      ? '⚠️ Expirado'
                      : diffDays === 0
                        ? '⚠️ Vence hoje'
                        : `${diffDays} dia(s) restante(s)`
                    }
                  </div>

                  <div style={{marginTop:4}}>
                    Stock: {formatQuantity(product.stock)} {product.unit || 'UN'}
                  </div>

                </div>

              );

            })}

          </div>

        </section>

      )}

      {/* ==========================
      ÚLTIMOS PRODUTOS
      ========================== */}



      <section


        style={{



          padding:20,



          marginBottom:25,



          borderRadius:20,



          background:



          'rgba(255,255,255,0.05)'



        }}



      >



        <h2>

          🛍 Últimos Produtos

        </h2>








        <ProductList



          products={latestProducts}



          updatePrice={handleUpdatePrice}



          sell={sell}



          remove={remove}



/>





      </section>









      {/* ==========================
      LUCRO POR PRODUTO
      ========================== */}



      <section


        style={{



          padding:20,



          marginBottom:25,



          borderRadius:20,



          background:



          'rgba(255,255,255,0.05)'



        }}



      >



        <h2>

          💰 Lucro por Produto

        </h2>



        <div


          style={{



            display:'grid',



            gridTemplateColumns:

            'repeat(auto-fit,minmax(240px,1fr))',



            gap:15,



            marginTop:20



          }}



        >



          {productProfits.map(product => (



            <div


              key={product.id}


              style={{



                padding:18,



                borderRadius:16,



                background:

                'rgba(255,255,255,0.06)',



                border:

                '1px solid rgba(255,255,255,0.08)'



              }}



            >



              <h3>

                {product.name}

              </h3>



              <p>

                Preço de Custo:

                <strong>

                  {' '}

                  {Number(

                    product.costPrice || 0

                  ).toLocaleString()} MZN

                </strong>

              </p>



              <p>

                Preço de Venda:

                <strong>

                  {' '}

                  {Number(

                    product.price || 0

                  ).toLocaleString()} MZN

                </strong>

              </p>



              <p>

                Quantidade Vendida:

                <strong>

                  {' '}

                  {Number(

                    product.soldQty || 0

                  )}

                </strong>

              </p>



              <p>

                Lucro por Unidade:

                <strong>

                  {' '}

                  {(

                    Number(product.price || 0) -

                    Number(product.costPrice || 0)

                  ).toLocaleString()} MZN

                </strong>

              </p>



              <p>

                Lucro Total do Produto:

                <strong>

                  {' '}

                  {(

                    (

                      Number(product.price || 0) -

                      Number(product.costPrice || 0)

                    )

                    *

                    Number(product.soldQty || 0)

                  ).toLocaleString()} MZN

                </strong>

              </p>



            </div>



          ))}



        </div>



      </section>









      {/* ==========================
      PRODUTOS MAIS E MENOS VENDIDOS
      ========================== */}



      <section


        style={{



          padding:20,



          marginBottom:25,



          borderRadius:20,



          background:

          'rgba(255,255,255,0.05)',



          boxShadow:

          '0 15px 40px rgba(0,0,0,.20)'



        }}



      >



        <h2>

          📊 Desempenho de Vendas

        </h2>



        <p

          style={{

            marginTop:5,

            opacity:0.7

          }}

        >

          Veja quais produtos têm melhor e pior desempenho.

        </p>



        <div


          style={{



            display:'grid',



            gridTemplateColumns:

            'repeat(auto-fit,minmax(280px,1fr))',



            gap:20,



            marginTop:20



          }}



        >



          {/* ==========================
          MAIS VENDIDOS
          ========================== */}



          <div


            style={{



              padding:20,



              borderRadius:20,



              background:

              'linear-gradient(135deg,rgba(34,197,94,0.12),rgba(15,23,42,0.75))',



              border:

              '1px solid rgba(34,197,94,0.25)',



              boxShadow:

              '0 10px 30px rgba(0,0,0,.20)'



            }}



          >



            <h3

              style={{

                marginTop:0

              }}

            >

              🔥 Produtos Mais Vendidos

            </h3>



            {bestSellingProducts.map(

              (product,index)=>(



                <div


                  key={product.id}


                  style={{



                    padding:15,



                    marginTop:10,



                    borderRadius:14,



                    background:

                    'rgba(255,255,255,0.06)',



                    border:

                    '1px solid rgba(255,255,255,0.06)'



                  }}



                >



                  <div


                    style={{



                      display:'flex',



                      justifyContent:

                      'space-between',



                      alignItems:'center',



                      gap:10



                    }}



                  >



                    <strong>

                      #{index + 1} — {product.name}

                    </strong>



                    <span>

                      🔥

                    </span>



                  </div>



                  <p

                    style={{

                      marginBottom:5

                    }}

                  >

                    🛒 Vendidos:

                    <strong>

                      {' '}

                      {Number(

                        product.soldQty || 0

                      )}

                      {' '}

                      {product.unit || 'UN'}

                    </strong>

                  </p>



                  <p

                    style={{

                      marginBottom:5

                    }}

                  >

                    📦 Stock:

                    <strong>

                      {' '}

                      {formatQuantity(product.stock)}

                    </strong>

                  </p>



                  <p

                    style={{

                      marginBottom:0

                    }}

                  >

                    💰 Lucro:

                    <strong>

                      {' '}

                      {(

                        (

                          Number(product.price || 0) -

                          Number(product.costPrice || 0)

                        )

                        *

                        Number(product.soldQty || 0)

                      ).toLocaleString()}

                      {' '}

                      MZN

                    </strong>

                  </p>



                </div>



              )

            )}



            {products.length === 0 && (

              <p>

                Nenhum produto cadastrado.

              </p>

            )}



          </div>



          {/* ==========================
          MENOS VENDIDOS
          ========================== */}



          <div


            style={{



              padding:20,



              borderRadius:20,



              background:

              'linear-gradient(135deg,rgba(239,68,68,0.12),rgba(15,23,42,0.75))',



              border:

              '1px solid rgba(239,68,68,0.25)',



              boxShadow:

              '0 10px 30px rgba(0,0,0,.20)'



            }}



          >



            <h3

              style={{

                marginTop:0

              }}

            >

              📉 Produtos Menos Vendidos

            </h3>



            {leastSellingProducts.map(

              (product,index)=>(



                <div


                  key={product.id}


                  style={{



                    padding:15,



                    marginTop:10,



                    borderRadius:14,



                    background:

                    'rgba(255,255,255,0.06)',



                    border:

                    '1px solid rgba(255,255,255,0.06)'



                  }}



                >



                  <div


                    style={{



                      display:'flex',



                      justifyContent:

                      'space-between',



                      alignItems:'center',



                      gap:10



                    }}



                  >



                    <strong>

                      #{index + 1} — {product.name}

                    </strong>



                    <span>

                      📉

                    </span>



                  </div>



                  <p

                    style={{

                      marginBottom:5

                    }}

                  >

                    🛒 Vendidos:

                    <strong>

                      {' '}

                      {Number(

                        product.soldQty || 0

                      )}

                      {' '}

                      {product.unit || 'UN'}

                    </strong>

                  </p>



                  <p

                    style={{

                      marginBottom:5

                    }}

                  >

                    📦 Stock:

                    <strong>

                      {' '}

                      {formatQuantity(product.stock)}

                    </strong>

                  </p>



                  <p

                    style={{

                      marginBottom:0

                    }}

                  >

                    💰 Lucro:

                    <strong>

                      {' '}

                      {(

                        (

                          Number(product.price || 0) -

                          Number(product.costPrice || 0)

                        )

                        *

                        Number(product.soldQty || 0)

                      ).toLocaleString()}

                      {' '}

                      MZN

                    </strong>

                  </p>



                </div>



              )

            )}



            {products.length === 0 && (

              <p>

                Nenhum produto cadastrado.

              </p>

            )}



          </div>



        </div>



      </section>
            {/* ==========================
      HISTÓRICO DE VENDAS
      ========================== */}



      <section


        style={{



          padding:20,



          marginBottom:25,



          borderRadius:20,



          background:



          'rgba(255,255,255,0.05)'



        }}



      >



        <h2>

          🧾 Histórico de Vendas

        </h2>








        <SalesHistory



          sales={safeSales}



        />





      </section>









      {/* ==========================
      GERAR PDF
      ========================== */}



      <button



        onClick={()=>



          generatePDF(



            safeSales,



            total



          )



        }



        style={{



          padding:'14px 25px',



          borderRadius:12,



          border:'none',



          cursor:'pointer',



          background:



          'linear-gradient(135deg,#2563eb,#1e40af)',



          color:'#fff',



          fontWeight:'bold',



          fontSize:15



        }}





      >



        📄 Gerar PDF



      </button>













      {/* ==========================
      MODAL DE VENDA
      ========================== */}



      {showSale && selectedProduct && (



        <div



          style={{



            position:'fixed',



            inset:0,



            background:'rgba(0,0,0,.70)',



            display:'flex',



            alignItems:'center',



            justifyContent:'center',



            zIndex:1000,



            padding:20



          }}



        >



          <div



            style={{



              width:'100%',



              maxWidth:380,



              padding:30,



              borderRadius:25,



              background:



              'linear-gradient(135deg,#1e293b,#0f172a)',



              boxShadow:



              '0 20px 60px rgba(0,0,0,.5)',



              textAlign:'center'



            }}



          >



            <h2>

              🧾 Finalizar Venda

            </h2>







            <p>

              Produto:

            </p>



            <strong>

              {selectedProduct.name}

            </strong>







            <p>

              Preço:

            </p>



            <strong>

              {Number(

                selectedProduct.price || 0

              ).toLocaleString()} MZN / {selectedProduct.unit || 'UN'}

            </strong>



            <p style={{marginTop:15,marginBottom:5}}>

              Unidade de venda:

            </p>

            <strong>

              {selectedProduct.unit || 'UN'}

            </strong>



            <p style={{marginTop:15,marginBottom:5}}>

              Stock disponível:

            </p>

            <strong>

              {formatQuantity(selectedProduct.stock)} {selectedProduct.unit || 'UN'}

            </strong>



            <p>

              Preço de custo:

            </p>



            <strong>

              {Number(

                selectedProduct.costPrice || 0

              ).toLocaleString()} MZN

            </strong>



            <p>

              Lucro por unidade:

            </p>



            <strong>

              {(

                Number(selectedProduct.price || 0) -

                Number(selectedProduct.costPrice || 0)

              ).toLocaleString()} MZN

            </strong>








            <p style={{marginTop:20,marginBottom:5,textAlign:'left',fontWeight:'bold'}}>

              Quantidade ({selectedProduct.unit || 'UN'}):

            </p>

            <p
              style={{
                marginTop:0,
                marginBottom:5,
                textAlign:'left',
                color:'#94a3b8',
                fontSize:12
              }}
            >
              {isIntegerUnit(selectedProduct.unit)
                ? 'Informe unidades inteiras.'
                : 'Pode usar vírgula. Exemplo: 0,750 KG.'
              }
            </p>



            <input



              type="number"



              inputMode={isIntegerUnit(selectedProduct.unit) ? 'numeric' : 'decimal'}

              min={isIntegerUnit(selectedProduct.unit) ? '1' : '0.001'}

              step={isIntegerUnit(selectedProduct.unit) ? '1' : '0.001'}

              placeholder={
                isIntegerUnit(selectedProduct.unit)
                  ? 'Ex.: 2'
                  : 'Ex.: 0,750'
              }

              value={qty}



              onChange={(e)=>



                setQty(e.target.value)



              }



              style={{



                width:'100%',



                marginTop:20,



                padding:14,



                borderRadius:12,



                border:'none',



                fontSize:16,



                boxSizing:'border-box'



              }}



/>



            <input

              type="number"

              min="0"

              value={discount}

              onChange={(e)=>

                setDiscount(e.target.value)

              }

              placeholder="Desconto (MZN)"

              style={{

                width:'100%',

                marginTop:15,

                padding:14,

                borderRadius:12,

                border:'none',

                fontSize:16,

                boxSizing:'border-box'

              }}

            />



            <label
              style={{
                display:'block',
                textAlign:'left',
                marginTop:20,
                marginBottom:7,
                fontWeight:'bold'
              }}
            >
              💳 Forma de pagamento
            </label>

            <select
              value={paymentMethod}
              onChange={(e)=>setPaymentMethod(e.target.value)}
              style={{
                width:'100%',
                padding:14,
                borderRadius:12,
                border:'none',
                fontSize:16,
                boxSizing:'border-box'
              }}
            >
              <option value="Dinheiro">💵 Dinheiro</option>
              <option value="Cartão">💳 Cartão</option>
              <option value="M-Pesa">📱 M-Pesa</option>
              <option value="e-Mola">📱 e-Mola</option>
              <option value="Transferência bancária">🏦 Transferência bancária</option>
            </select>

            <p style={{marginTop:18,marginBottom:5}}>

              Subtotal:

              <strong>

                {' '}

                {(Number(selectedProduct.price || 0) * parseDecimal(qty)).toLocaleString()} MZN

              </strong>

            </p>



            <p style={{marginTop:5,marginBottom:5}}>

              Desconto:

              <strong>

                {' '}

                {parseDecimal(discount).toLocaleString()} MZN

              </strong>

            </p>



            <p style={{fontSize:20,marginTop:8}}>

              Total a pagar:

              <strong>

                {' '}

                {Math.max(0,

                  (Number(selectedProduct.price || 0) * parseDecimal(qty)) -

                  parseDecimal(discount)

                ).toLocaleString()} MZN

              </strong>

            </p>



            <div



              style={{



                display:'flex',



                gap:15,



                marginTop:25



              }}



            >



              <button



                onClick={confirmSale}



                style={{



                  flex:1,



                  padding:13,



                  borderRadius:12,



                  border:'none',



                  cursor:'pointer',



                  background:'#22c55e',



                  color:'#fff',



                  fontWeight:'bold'



                }}



              >



                ✅ Confirmar



              </button>









              <button



                onClick={()=>{



                  setShowSale(false);



                  setSelectedProduct(null);



                  setQty(1);

                  setDiscount(0);



                }}



                style={{



                  flex:1,



                  padding:13,



                  borderRadius:12,



                  border:'none',



                  cursor:'pointer',



                  background:'#ef4444',



                  color:'#fff',



                  fontWeight:'bold'



                }}



              >



                ❌ Cancelar



              </button>






            </div>







          </div>





        </div>



      )}








    </main>


  );


}
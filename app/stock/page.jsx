'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';


export default function Page() {

  const router = useRouter();

  const [products, setProducts] = useState([]);



  // BUSCAR PRODUTOS DA API PRISMA
  async function loadProducts() {

    try {

      const res = await fetch('/api/products');

      const data = await res.json();

      setProducts(data);


    } catch (error) {

      console.log(
        'Erro ao carregar produtos:',
        error
      );

    }

  }





  // GERAR PDF DO STOCK
  async function generatePDF(){

    try {


      const res = await fetch(
        '/api/stock/pdf'
      );


      const blob = await res.blob();


      const url = window.URL.createObjectURL(
        blob
      );



      const link = document.createElement(
        'a'
      );


      link.href = url;


      link.download =
      'stock.pdf';



      document.body.appendChild(
        link
      );


      link.click();



      document.body.removeChild(
        link
      );



      window.URL.revokeObjectURL(
        url
      );



    } catch(error){


      console.log(
        'Erro ao gerar PDF:',
        error
      );


    }

  }






  useEffect(() => {

    loadProducts();

  }, []);






  return (

    <main

      style={{

        padding:25,

        minHeight:'100vh',

        background:
        'linear-gradient(135deg, #0f172a, #1e293b, #0b1220)',

        color:'#fff',

        fontFamily:'Arial'

      }}

    >


      <div

        style={{

          display:'flex',

          justifyContent:'space-between',

          alignItems:'center',

          marginBottom:25

        }}

      >


        <h1 style={{fontSize:26}}>

          📦 Gestão de Stock Premium

        </h1>
                <div

          style={{

            display:'flex',

            gap:10

          }}

        >



          <button

            onClick={generatePDF}

            style={{

              padding:'10px 18px',

              borderRadius:12,

              border:'none',

              cursor:'pointer',

              fontWeight:'bold',

              background:
              'linear-gradient(90deg,#16a34a,#15803d)',

              color:'#fff'

            }}

          >

            📄 Gerar PDF

          </button>





          <button

            onClick={() => router.push('/dashboard')}

            style={{

              padding:'10px 18px',

              borderRadius:12,

              border:'none',

              cursor:'pointer',

              fontWeight:'bold',

              background:
              'linear-gradient(90deg,#2563eb,#1d4ed8)',

              color:'#fff'

            }}

          >

            ⬅ Voltar ao Dashboard

          </button>



        </div>



      </div>





      <div

        style={{

          display:'grid',

          gridTemplateColumns:
          'repeat(auto-fit,minmax(180px,1fr))',

          gap:15,

          marginBottom:25

        }}

      >



        <div style={cardStyle('#22c55e')}>

          <h3>

            Total Produtos

          </h3>


          <p>

            {products.length}

          </p>


        </div>







        <div style={cardStyle('#f59e0b')}>

          <h3>

            Total Stock

          </h3>


          <p>

            {

              products.reduce(

                (acc,p)=>

                acc + (p.stock || 0),

                0

              )

            }

          </p>


        </div>







        <div style={cardStyle('#3b82f6')}>

          <h3>

            Produtos Ativos

          </h3>


          <p>

            {

              products.filter(

                p => p.stock > 0

              ).length

            }

          </p>


        </div>



      </div>
            <div

        style={{

          display:'grid',

          gap:12

        }}

      >



      {

        products.length === 0 ?


        <p>

          Sem produtos cadastrados ainda

        </p>



        :



        products.map((p)=>(


          <div

            key={p.id}

            style={{

              background:

              'linear-gradient(90deg,#1e293b,#111827)',


              padding:18,


              borderRadius:14,


              display:'flex',


              justifyContent:'space-between',


              alignItems:'center'

            }}

          >





            <div>


              <h3>

                {p.name}

              </h3>




              <p>

                Preço: {p.price} MZN

              </p>


            </div>





            <div

              style={{

                textAlign:'right'

              }}

            >




              <p>

                Stock:


                <strong

                  style={{

                    color:

                    p.stock > 5

                    ? '#22c55e'

                    : '#ef4444'

                  }}

                >

                  {p.stock}

                </strong>


              </p>







              <p>

                Vendidos:


                {p.soldQty || 0}


              </p>







              {

                p.stock <= 5 &&


                <p

                  style={{

                    color:'#ef4444',

                    fontSize:12

                  }}

                >

                  ⚠ Stock baixo

                </p>


              }




            </div>



          </div>



        ))


      }



      </div>


    </main>

  );

}







function cardStyle(color){


 return {


  background:

  'linear-gradient(135deg,#1e293b,#0f172a)',



  padding:15,



  borderRadius:14,



  borderLeft:

  `4px solid ${color}`,



  boxShadow:

  '0 10px 25px rgba(0,0,0,0.3)'


 };


}
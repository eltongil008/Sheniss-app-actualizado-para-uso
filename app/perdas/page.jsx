'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PerdasPage() {

  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [losses, setLosses] = useState([]);

  const [form, setForm] = useState({

    productId: '',
    type: 'ESTRAGADO',
    quantity: '',
    reason: ''

  });

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');


  async function loadData() {

    try {

      setLoadingData(true);

      const productsRes =
        await fetch('/api/products');

      const productsData =
        await productsRes.json();

      setProducts(
        Array.isArray(productsData)
          ? productsData
          : []
      );


      const lossesRes =
        await fetch('/api/losses');

      const lossesData =
        await lossesRes.json();

      setLosses(
        Array.isArray(lossesData)
          ? lossesData
          : []
      );


    } catch (err) {

      console.error(err);

      setError(
        'Erro ao carregar os dados.'
      );

    } finally {

      setLoadingData(false);

    }

  }


  useEffect(() => {

    loadData();

  }, []);


  const selectedProduct =
    products.find(
      product =>
        Number(product.id) ===
        Number(form.productId)
    );


  const quantity =
    Number(form.quantity || 0);


  const costPrice =
    Number(
      selectedProduct?.costPrice || 0
    );


  const lossValue =
    costPrice * quantity;


  async function handleSubmit(e) {

    e.preventDefault();

    setError('');
    setSuccess('');


    if (!form.productId) {

      setError(
        'Selecione um produto.'
      );

      return;

    }


    if (
      !quantity ||
      quantity <= 0
    ) {

      setError(
        'Informe uma quantidade válida.'
      );

      return;

    }


    if (
      selectedProduct &&
      quantity > selectedProduct.stock
    ) {

      setError(
        `Stock insuficiente. Disponível: ${selectedProduct.stock}`
      );

      return;

    }


    try {

      setLoading(true);


      const res =
        await fetch('/api/losses', {

          method: 'POST',

          headers: {
            'Content-Type':
              'application/json'
          },

          body: JSON.stringify(form)

        });


      const data =
        await res.json();


      if (!res.ok) {

        setError(
          data.error ||
          'Erro ao registar perda.'
        );

        return;

      }


      setSuccess(
        'Perda registada com sucesso.'
      );


      setForm({

        productId: '',
        type: 'ESTRAGADO',
        quantity: '',
        reason: ''

      });


      await loadData();


    } catch (err) {

      console.error(err);

      setError(
        'Erro ao comunicar com o servidor.'
      );

    } finally {

      setLoading(false);

    }

  }


  const totalQuantity =
    losses.reduce(

      (total, loss) =>
        total +
        Number(loss.quantity || 0),

      0

    );


  const totalLoss =
    losses.reduce(

      (total, loss) =>
        total +
        Number(loss.total || 0),

      0

    );


  const damaged =
    losses
      .filter(
        loss =>
          loss.type === 'ESTRAGADO'
      )
      .reduce(
        (total, loss) =>
          total +
          Number(loss.quantity || 0),
        0
      );


  const lost =
    losses
      .filter(
        loss =>
          loss.type === 'PERDIDO'
      )
      .reduce(
        (total, loss) =>
          total +
          Number(loss.quantity || 0),
        0
      );


  const internalUse =
    losses
      .filter(
        loss =>
          loss.type === 'USO_INTERNO'
      )
      .reduce(
        (total, loss) =>
          total +
          Number(loss.quantity || 0),
        0
      );


  function typeLabel(type) {

    if (type === 'ESTRAGADO')
      return '❌ Estragado';

    if (type === 'PERDIDO')
      return '🗑️ Perdido';

    if (type === 'USO_INTERNO')
      return '🏪 Uso interno';

    return type;

  }


  function formatDate(date) {

    return new Date(date)
      .toLocaleString('pt-MZ');

  }


  return (

    <main

      style={{

        minHeight: '100vh',

        padding: '25px',

        boxSizing: 'border-box',

        background:
          'linear-gradient(135deg,#020617,#0f172a,#1e293b)',

        color: '#fff',

        fontFamily: 'Arial'

      }}

    >

      {/* HEADER */}

      <div

        style={{

          display: 'flex',

          justifyContent: 'space-between',

          alignItems: 'center',

          gap: 15,

          flexWrap: 'wrap',

          marginBottom: 25,

          padding: 20,

          borderRadius: 20,

          background:
            'rgba(255,255,255,.06)',

          border:
            '1px solid rgba(255,255,255,.08)',

          boxShadow:
            '0 15px 40px rgba(0,0,0,.30)'

        }}

      >

        <div>

          <h1
            style={{
              margin: 0,
              fontSize: 28
            }}
          >

            📉 Perdas e Consumo Interno

          </h1>

          <p
            style={{
              opacity: .65
            }}
          >

            Registe produtos estragados,
            perdidos ou utilizados na mercearia.

          </p>

        </div>


        <button

          onClick={() =>
            router.push('/dashboard')
          }

          style={{

            padding: '12px 20px',

            borderRadius: 12,

            border: 'none',

            cursor: 'pointer',

            background:
              'linear-gradient(135deg,#2563eb,#1d4ed8)',

            color: '#fff',

            fontWeight: 'bold'

          }}

        >

          ⬅ Dashboard

        </button>

      </div>


      {/* CARDS */}

      <div

        style={{

          display: 'grid',

          gridTemplateColumns:
            'repeat(auto-fit,minmax(180px,1fr))',

          gap: 15,

          marginBottom: 25

        }}

      >

        <Card
          title="Total de Registos"
          value={losses.length}
          icon="📋"
        />

        <Card
          title="Unidades Perdidas"
          value={totalQuantity}
          icon="📦"
        />

        <Card
          title="Valor Total"
          value={
            `${totalLoss.toLocaleString()} MZN`
          }
          icon="💰"
        />

        <Card
          title="Estragados"
          value={damaged}
          icon="❌"
        />

        <Card
          title="Perdidos"
          value={lost}
          icon="🗑️"
        />

        <Card
          title="Uso Interno"
          value={internalUse}
          icon="🏪"
        />

      </div>


      {/* FORMULÁRIO */}

      <section

        style={{

          padding: 25,

          marginBottom: 25,

          borderRadius: 22,

          background:
            'rgba(255,255,255,.06)',

          border:
            '1px solid rgba(255,255,255,.08)',

          boxShadow:
            '0 15px 40px rgba(0,0,0,.25)'

        }}

      >

        <h2
          style={{
            marginTop: 0
          }}
        >

          ➕ Registar Nova Perda

        </h2>


        <form
          onSubmit={handleSubmit}
        >

          <div

            style={{

              display: 'grid',

              gridTemplateColumns:
                'repeat(auto-fit,minmax(220px,1fr))',

              gap: 15

            }}

          >

            {/* PRODUTO */}

            <div>

              <label>

                Produto

              </label>

              <select

                value={form.productId}

                onChange={e =>
                  setForm({
                    ...form,
                    productId:
                      e.target.value
                  })
                }

                style={inputStyle}

              >

                <option value="">

                  Selecionar produto

                </option>

                {products.map(product => (

                  <option
                    key={product.id}
                    value={product.id}
                  >

                    {product.name}
                    {' '}
                    — Stock:
                    {product.stock}

                  </option>

                ))}

              </select>

            </div>


            {/* TIPO */}

            <div>

              <label>

                Tipo

              </label>

              <select

                value={form.type}

                onChange={e =>
                  setForm({
                    ...form,
                    type:
                      e.target.value
                  })
                }

                style={inputStyle}

              >

                <option value="ESTRAGADO">

                  ❌ Estragado

                </option>

                <option value="PERDIDO">

                  🗑️ Perdido

                </option>

                <option value="USO_INTERNO">

                  🏪 Uso interno

                </option>

              </select>

            </div>


            {/* QUANTIDADE */}

            <div>

              <label>

                Quantidade

              </label>

              <input

                type="number"

                min="1"

                max={
                  selectedProduct?.stock || undefined
                }

                value={form.quantity}

                onChange={e =>
                  setForm({
                    ...form,
                    quantity:
                      e.target.value
                  })
                }

                placeholder="Quantidade"

                style={inputStyle}

              />

            </div>


            {/* VALOR */}

            <div>

              <label>

                Valor da Perda

              </label>

              <div

                style={{

                  ...inputStyle,

                  display: 'flex',

                  alignItems: 'center',

                  boxSizing: 'border-box',

                  background:
                    'rgba(0,0,0,.20)'

                }}

              >

                {lossValue.toLocaleString()}
                {' '}
                MZN

              </div>

            </div>

          </div>


          {/* MOTIVO */}

          <div
            style={{
              marginTop: 15
            }}
          >

            <label>

              Motivo / Observação

            </label>

            <textarea

              value={form.reason}

              onChange={e =>
                setForm({
                  ...form,
                  reason:
                    e.target.value
                })
              }

              placeholder="Ex.: validade vencida, produto quebrado, consumo da loja..."

              rows={4}

              style={{

                ...inputStyle,

                resize: 'vertical',

                width: '100%',

                boxSizing: 'border-box'

              }}

            />

          </div>


          {/* INFORMAÇÃO DO PRODUTO */}

          {selectedProduct && (

            <div

              style={{

                marginTop: 15,

                padding: 18,

                borderRadius: 16,

                background:
                  'rgba(37,99,235,.10)',

                border:
                  '1px solid rgba(37,99,235,.20)'

              }}

            >

              <strong>

                {selectedProduct.name}

              </strong>

              <p>

                Stock atual:
                {' '}
                {selectedProduct.stock}

              </p>

              <p>

                Preço de custo:
                {' '}
                {costPrice.toLocaleString()}
                {' '}
                MZN

              </p>

              <p
                style={{
                  marginBottom: 0
                }}
              >

                Valor desta perda:
                {' '}
                <strong>

                  {lossValue.toLocaleString()}
                  {' '}
                  MZN

                </strong>

              </p>

            </div>

          )}


          {/* MENSAGENS */}

          {error && (

            <div

              style={{

                marginTop: 15,

                padding: 14,

                borderRadius: 12,

                background:
                  'rgba(239,68,68,.12)',

                color: '#fca5a5'

              }}

            >

              ❌ {error}

            </div>

          )}


          {success && (

            <div

              style={{

                marginTop: 15,

                padding: 14,

                borderRadius: 12,

                background:
                  'rgba(34,197,94,.12)',

                color: '#86efac'

              }}

            >

              ✅ {success}

            </div>

          )}


          {/* BOTÃO */}

          <button

            type="submit"

            disabled={loading}

            style={{

              marginTop: 20,

              width: '100%',

              padding: 15,

              borderRadius: 14,

              border: 'none',

              cursor:
                loading
                  ? 'not-allowed'
                  : 'pointer',

              background:
                loading
                  ? '#475569'
                  : 'linear-gradient(135deg,#ef4444,#b91c1c)',

              color: '#fff',

              fontWeight: 'bold',

              fontSize: 15

            }}

          >

            {loading
              ? '⏳ A registar...'
              : '📉 Registar Perda'}

          </button>

        </form>

      </section>


      {/* HISTÓRICO */}

      <section

        style={{

          padding: 25,

          borderRadius: 22,

          background:
            'rgba(255,255,255,.06)',

          border:
            '1px solid rgba(255,255,255,.08)',

          boxShadow:
            '0 15px 40px rgba(0,0,0,.25)'

        }}

      >

        <div

          style={{

            display: 'flex',

            justifyContent: 'space-between',

            alignItems: 'center',

            flexWrap: 'wrap',

            gap: 10

          }}

        >

          <div>

            <h2
              style={{
                marginTop: 0
              }}
            >

              🧾 Histórico de Perdas

            </h2>

            <p
              style={{
                opacity: .65
              }}
            >

              Todos os produtos retirados do stock.

            </p>

          </div>

          <strong>

            {losses.length}
            {' '}
            registo(s)

          </strong>

        </div>


        {loadingData ? (

          <div
            style={{
              padding: 25,
              textAlign: 'center'
            }}
          >

            ⏳ A carregar...

          </div>

        ) : losses.length === 0 ? (

          <div

            style={{

              padding: 30,

              textAlign: 'center',

              borderRadius: 16,

              background:
                'rgba(255,255,255,.04)'

            }}

          >

            📦 Nenhuma perda registada.

          </div>

        ) : (

          <div

            style={{

              display: 'grid',

              gap: 12

            }}

          >

            {losses.map(loss => (

              <div

                key={loss.id}

                style={{

                  padding: 18,

                  borderRadius: 16,

                  background:
                    'rgba(255,255,255,.04)',

                  border:
                    '1px solid rgba(255,255,255,.07)'

                }}

              >

                <div

                  style={{

                    display: 'flex',

                    justifyContent:
                      'space-between',

                    alignItems: 'center',

                    gap: 15,

                    flexWrap: 'wrap'

                  }}

                >

                  <div>

                    <h3
                      style={{
                        marginTop: 0
                      }}
                    >

                      {loss.product?.name ||
                        'Produto'}

                    </h3>

                    <p>

                      {typeLabel(loss.type)}

                    </p>

                  </div>


                  <strong
                    style={{
                      fontSize: 18
                    }}
                  >

                    {Number(
                      loss.total || 0
                    ).toLocaleString()}

                    {' '}

                    MZN

                  </strong>

                </div>


                <div

                  style={{

                    display: 'grid',

                    gridTemplateColumns:
                      'repeat(auto-fit,minmax(150px,1fr))',

                    gap: 10

                  }}

                >

                  <Info
                    title="Quantidade"
                    value={
                      loss.quantity
                    }
                  />

                  <Info
                    title="Custo Unitário"
                    value={
                      `${Number(
                        loss.costPrice || 0
                      ).toLocaleString()} MZN`
                    }
                  />

                  <Info
                    title="Data"
                    value={
                      formatDate(
                        loss.createdAt
                      )
                    }
                  />

                </div>


                {loss.reason && (

                  <div

                    style={{

                      marginTop: 12,

                      padding: 12,

                      borderRadius: 12,

                      background:
                        'rgba(255,255,255,.04)'

                    }}

                  >

                    📝 {loss.reason}

                  </div>

                )}

              </div>

            ))}

          </div>

        )}

      </section>

    </main>

  );

}


function Card({
  title,
  value,
  icon
}) {

  return (

    <div

      style={{

        padding: 18,

        borderRadius: 18,

        background:
          'linear-gradient(135deg,#1e293b,#0f172a)',

        border:
          '1px solid rgba(255,255,255,.08)',

        boxShadow:
          '0 10px 25px rgba(0,0,0,.25)'

      }}

    >

      <div
        style={{
          fontSize: 14,
          opacity: .65
        }}
      >

        {icon}
        {' '}
        {title}

      </div>

      <div

        style={{

          marginTop: 10,

          fontSize: 24,

          fontWeight: 'bold'

        }}

      >

        {value}

      </div>

    </div>

  );

}


function Info({
  title,
  value
}) {

  return (

    <div

      style={{

        padding: 12,

        borderRadius: 12,

        background:
          'rgba(255,255,255,.04)'

      }}

    >

      <div

        style={{

          fontSize: 12,

          opacity: .55

        }}

      >

        {title}

      </div>

      <strong>

        {value}

      </strong>

    </div>

  );

}


const inputStyle = {

  width: '100%',

  marginTop: 7,

  padding: 13,

  borderRadius: 12,

  border:
    '1px solid rgba(255,255,255,.10)',

  background:
    'rgba(255,255,255,.06)',

  color: '#fff',

  outline: 'none',

  fontSize: 15,

  boxSizing: 'border-box'

};
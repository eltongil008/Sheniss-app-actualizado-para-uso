'use client';

import { useState } from 'react';
import { styles } from '../styles/styles';

export default function SalesHistory({
  sales,
  onSaleCancelled
}) {

  const [loadingId, setLoadingId] = useState(null);


  // ======================================================
  // DEVOLVER / CANCELAR VENDA
  // ======================================================

  const handleReturn = async (sale) => {

    const confirmed = window.confirm(

      `Tem certeza que deseja devolver/cancelar a venda de ${sale.product}?\n\n` +

      `Quantidade: ${sale.quantity}\n` +

      `Valor: ${Number(
        sale.amount || 0
      ).toLocaleString()} MZN\n\n` +

      `Esta operação irá devolver o produto ao stock.`

    );


    if (!confirmed) {
      return;
    }


    try {

      setLoadingId(sale.id);


      const response = await fetch(
        '/api/sales',
        {
          method: 'DELETE',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            id: sale.id
          })

        }
      );


      const data =
        await response.json();


      if (!response.ok) {

        alert(
          data.error ||
          'Erro ao devolver a venda.'
        );

        return;

      }


      alert(
        'Venda devolvida com sucesso.\n\n' +
        'O produto foi devolvido ao stock.'
      );


      if (
        typeof onSaleCancelled === 'function'
      ) {

        await onSaleCancelled(
          sale.id
        );

      }


    } catch (error) {

      console.error(
        'Erro ao devolver venda:',
        error
      );


      alert(
        'Não foi possível devolver a venda.'
      );


    } finally {

      setLoadingId(null);

    }

  };


  // ======================================================
  // FORMA DE PAGAMENTO
  // ======================================================

  const getPaymentInfo = (method) => {

    switch (method) {

      case 'Dinheiro':

        return {
          icon: '💵',
          label: 'Dinheiro'
        };


      case 'Cartão':

        return {
          icon: '💳',
          label: 'Cartão'
        };


      case 'M-Pesa':

        return {
          icon: '📱',
          label: 'M-Pesa'
        };


      case 'e-Mola':

        return {
          icon: '📱',
          label: 'e-Mola'
        };


      case 'Transferência bancária':

        return {
          icon: '🏦',
          label: 'Transferência bancária'
        };


      default:

        return {
          icon: '💵',
          label: method || 'Dinheiro'
        };

    }

  };


  return (

    <>

      <h2>
        🧾 Histórico de Vendas
      </h2>


      <div
        style={{
          display: 'grid',
          gap: 12,
          marginTop: 15
        }}
      >


        {/* ======================================================
        NENHUMA VENDA
        ====================================================== */}

        {sales.length === 0 ? (

          <div
            style={{
              padding: 25,
              borderRadius: 16,

              background:
                'linear-gradient(135deg,#1e293b,#111827)',

              color: '#94a3b8',

              textAlign: 'center',

              border:
                '1px solid rgba(255,255,255,0.08)'
            }}
          >

            <div
              style={{
                fontSize: 35,
                marginBottom: 8
              }}
            >
              🧾
            </div>

            Nenhuma venda registada.

          </div>

        ) : (


          /* ======================================================
          LISTA DE VENDAS
          ====================================================== */

          sales.map((s, i) => {


            const cancelled =
              Boolean(s.cancelled);


            const amount =
              Number(
                s.amount || 0
              );


            const discount =
              Number(
                s.discount || 0
              );


            const quantity =
              Number(
                s.quantity || 0
              );


            const payment =
              getPaymentInfo(
                s.paymentMethod
              );


            return (

              <div

                key={
                  s.id || i
                }

                style={{

                  ...(styles.history || {}),

                  padding: 18,

                  borderRadius: 16,

                  display: 'flex',

                  justifyContent:
                    'space-between',

                  alignItems: 'center',

                  gap: 18,

                  flexWrap: 'wrap',

                  background:

                    cancelled

                      ?

                      'linear-gradient(135deg,#3f1d1d,#1f1414)'

                      :

                      'linear-gradient(135deg,#1e293b,#111827)',

                  border:

                    cancelled

                      ?

                      '1px solid #7f1d1d'

                      :

                      '1px solid #334155',

                  boxShadow:
                    '0 8px 25px rgba(0,0,0,.20)'

                }}

              >


                {/* ==================================================
                INFORMAÇÕES DA VENDA
                ================================================== */}

                <div
                  style={{
                    flex: 1,
                    minWidth: 230
                  }}
                >


                  {/* PRODUTO */}

                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 'bold',
                      marginBottom: 8
                    }}
                  >

                    🛍️ {s.product}

                  </div>


                  {/* QUANTIDADE */}

                  <div
                    style={{
                      fontSize: 13,
                      color: '#cbd5e1',
                      marginBottom: 4
                    }}
                  >

                    📦 Quantidade:
                    {' '}
                    <strong>
                      {quantity}
                    </strong>

                  </div>


                  {/* TOTAL */}

                  <div
                    style={{
                      fontSize: 14,
                      color: '#fff',
                      marginTop: 5
                    }}
                  >

                    💰 Total:
                    {' '}

                    <strong
                      style={{
                        fontSize: 16
                      }}
                    >
                      {amount.toLocaleString()}
                      {' '}
                      MZN
                    </strong>

                  </div>


                  {/* DESCONTO */}

                  {discount > 0 && (

                    <div
                      style={{
                        fontSize: 13,
                        color: '#fbbf24',
                        marginTop: 5
                      }}
                    >

                      🏷️ Desconto:
                      {' '}

                      {discount.toLocaleString()}
                      {' '}
                      MZN

                    </div>

                  )}


                  {/* FORMA DE PAGAMENTO */}

                  <div
                    style={{
                      display: 'inline-flex',

                      alignItems: 'center',

                      gap: 7,

                      marginTop: 9,

                      padding:
                        '7px 11px',

                      borderRadius: 10,

                      background:
                        'rgba(59,130,246,0.12)',

                      border:
                        '1px solid rgba(59,130,246,0.25)',

                      color: '#bfdbfe',

                      fontSize: 13,

                      fontWeight: 'bold'
                    }}
                  >

                    <span>
                      {payment.icon}
                    </span>

                    <span>
                      {payment.label}
                    </span>

                  </div>


                  {/* DATA */}

                  <div
                    style={{
                      fontSize: 12,
                      color: '#94a3b8',
                      marginTop: 7
                    }}
                  >

                    🕐 {s.time || ''}

                  </div>


                </div>


                {/* ==================================================
                AÇÕES
                ================================================== */}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10
                  }}
                >


                  {cancelled ? (

                    <span
                      style={{
                        display:
                          'inline-flex',

                        alignItems:
                          'center',

                        gap: 6,

                        padding:
                          '9px 13px',

                        borderRadius: 10,

                        background:
                          '#7f1d1d',

                        color:
                          '#fecaca',

                        fontWeight:
                          'bold',

                        fontSize: 12
                      }}
                    >

                      🔴 Venda devolvida

                    </span>

                  ) : (

                    <button

                      onClick={() =>
                        handleReturn(s)
                      }

                      disabled={
                        loadingId === s.id
                      }

                      style={{

                        padding:
                          '11px 15px',

                        borderRadius: 10,

                        border: 'none',

                        cursor:

                          loadingId === s.id

                            ?

                            'not-allowed'

                            :

                            'pointer',

                        background:

                          loadingId === s.id

                            ?

                            '#475569'

                            :

                            'linear-gradient(135deg,#f59e0b,#b45309)',

                        color: '#fff',

                        fontWeight:
                          'bold',

                        fontSize: 13,

                        opacity:

                          loadingId === s.id

                            ?

                            0.7

                            :

                            1

                      }}

                    >

                      {loadingId === s.id

                        ?

                        '⏳ A devolver...'

                        :

                        '↩️ Devolver'

                      }

                    </button>

                  )}

                </div>


              </div>

            );

          })

        )}

      </div>

    </>

  );

}
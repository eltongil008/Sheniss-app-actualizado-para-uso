'use client';

import { useState } from 'react';
import { styles } from '../styles/styles';

export default function ProductList({
  products,
  updatePrice,
  sell,
  remove
}) {

  const [loadingId, setLoadingId] =
    useState(null);

  const [editPrice, setEditPrice] =
    useState({});

  const [editingId, setEditingId] =
    useState(null);


  // ======================================================
  // UNIDADE
  // ======================================================

  const getUnit = (product) => {

    const unit =
      String(
        product?.unit || 'UN'
      )
        .trim()
        .toUpperCase();

    return unit || 'UN';

  };


  // ======================================================
  // FORMATAR QUANTIDADE
  // ======================================================

  const formatQuantity = (
    value,
    unit
  ) => {

    const number =
      Number(value || 0);

    if (
      unit === 'UN' ||
      unit === 'CX'
    ) {

      return number.toLocaleString(
        'pt-PT',
        {
          maximumFractionDigits: 0
        }
      );

    }


    return number.toLocaleString(
      'pt-PT',
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 3
      }
    );

  };


  // ======================================================
  // ALTERAR PREÇO
  // ======================================================

  const handleUpdate = async (id) => {

    const price =
      Number(
        editPrice[id]
      );


    if (
      !Number.isFinite(price) ||
      price < 0
    ) {

      alert(
        'Introduza um preço válido.'
      );

      return;

    }


    try {

      setLoadingId(id);


      await updatePrice(
        id,
        price
      );


      setEditPrice(
        (prev) => ({

          ...prev,

          [id]: ''

        })
      );


      setEditingId(null);


    } catch (error) {

      console.error(
        'Erro ao alterar preço:',
        error
      );


      alert(
        'Não foi possível alterar o preço.'
      );


    } finally {

      setLoadingId(null);

    }

  };


  // ======================================================
  // APAGAR PRODUTO
  // ======================================================

  const handleDelete = async (id) => {

    const confirmed =
      window.confirm(
        'Tem certeza que deseja apagar este produto?'
      );


    if (!confirmed) {

      return;

    }


    try {

      setLoadingId(id);


      await remove(id);


    } catch (error) {

      console.error(
        'Erro ao apagar produto:',
        error
      );


      alert(
        'Não foi possível apagar o produto.'
      );


    } finally {

      setLoadingId(null);

    }

  };


  // ======================================================
  // RENDER
  // ======================================================

  return (

    <>

      {products.map((p) => {

        const unit =
          getUnit(p);


        const stock =
          Number(
            p.stock || 0
          );


        const soldQty =
          Number(
            p.soldQty || 0
          );


        const price =
          Number(
            p.price || 0
          );


        return (

          <div
            key={p.id}
            style={styles.row}
          >


            {/* ==================================================
            INFORMAÇÕES DO PRODUTO
            ================================================== */}

            <div>

              <strong>
                {p.name}
              </strong>


              <br />


              Preço:

              <strong>

                {' '}

                {price.toLocaleString(
                  'pt-PT'
                )}

                {' '}

                MZN / {unit}

              </strong>


              <br />


              Estoque:

              {' '}

              <strong>

                {formatQuantity(
                  stock,
                  unit
                )}

                {' '}

                {unit}

              </strong>


              {' | '}


              Vendidos:

              {' '}

              <strong>

                {formatQuantity(
                  soldQty,
                  unit
                )}

                {' '}

                {unit}

              </strong>


              {/* ==================================================
              INDICAÇÃO DA UNIDADE
              ================================================== */}

              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  color: '#94a3b8'
                }}
              >

                📏 Vendido por:

                {' '}

                <strong
                  style={{
                    color: '#e2e8f0'
                  }}
                >
                  {unit}
                </strong>

              </div>

            </div>


            {/* ==================================================
            CAMPO ALTERAR PREÇO
            ================================================== */}

            {editingId === p.id && (

              <input

                style={{
                  ...styles.price,
                  padding: 10,
                  borderRadius: 10,
                  border:
                    '2px solid #f59e0b'
                }}

                type="number"

                min="0"

                step="0.01"

                placeholder="Novo preço"

                value={
                  editPrice[p.id] ?? ''
                }

                onChange={(e) =>

                  setEditPrice({

                    ...editPrice,

                    [p.id]:
                      e.target.value

                  })

                }

              />

            )}


            {/* ==================================================
            BOTÃO ALTERAR PREÇO
            ================================================== */}

            {editingId !== p.id ? (

              <button

                onClick={() =>
                  setEditingId(p.id)
                }

                style={{

                  padding:
                    '10px 18px',

                  borderRadius:
                    12,

                  border:
                    'none',

                  cursor:
                    'pointer',

                  background:
                    'linear-gradient(135deg,#f59e0b,#d97706)',

                  color:
                    '#fff',

                  fontWeight:
                    'bold',

                  boxShadow:
                    '0 8px 20px rgba(245,158,11,.35)'

                }}

              >

                ✏️ Alterar Preço

              </button>

            ) : (

              <button

                onClick={() =>
                  handleUpdate(p.id)
                }

                disabled={
                  loadingId === p.id
                }

                style={{

                  padding:
                    '10px 18px',

                  borderRadius:
                    12,

                  border:
                    'none',

                  cursor:
                    loadingId === p.id
                      ? 'not-allowed'
                      : 'pointer',

                  background:
                    'linear-gradient(135deg,#22c55e,#15803d)',

                  color:
                    '#fff',

                  fontWeight:
                    'bold',

                  opacity:
                    loadingId === p.id
                      ? 0.6
                      : 1

                }}

              >

                {loadingId === p.id

                  ?

                  '⏳ A guardar...'

                  :

                  '💾 Guardar Preço'

                }

              </button>

            )}


            {/* ==================================================
            BOTÕES
            ================================================== */}

            <div>


              {/* ==================================================
              VENDER
              ================================================== */}

              <button

                style={{

                  ...styles.sell,

                  opacity:
                    loadingId === p.id
                      ? 0.6
                      : 1,

                  cursor:
                    loadingId === p.id
                      ? 'not-allowed'
                      : 'pointer'

                }}

                onClick={() =>
                  sell(p.id)
                }

                disabled={
                  loadingId === p.id ||
                  stock <= 0
                }

              >

                🛒 Vender

              </button>


              {/* ==================================================
              APAGAR
              ================================================== */}

              <button

                style={styles.delete}

                onClick={() =>
                  handleDelete(p.id)
                }

                disabled={
                  loadingId === p.id
                }

              >

                {loadingId === p.id

                  ?

                  '⏳ A apagar...'

                  :

                  '🗑️ Apagar'

                }

              </button>


            </div>


          </div>

        );

      })}

    </>

  );

}
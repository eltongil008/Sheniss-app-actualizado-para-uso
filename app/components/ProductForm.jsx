'use client';

import { useState } from 'react';
import { styles } from '../styles/styles';

export default function ProductForm({
  form,
  setForm,
  addProduct
}) {

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const [open, setOpen] =
    useState(false);


  // ======================================================
  // UNIDADES DISPONÍVEIS
  // ======================================================

  const units = [
    {
      value: 'UN',
      label: 'UN — Unidade'
    },
    {
      value: 'KG',
      label: 'KG — Quilograma'
    },
    {
      value: 'G',
      label: 'G — Grama'
    },
    {
      value: 'L',
      label: 'L — Litro'
    },
    {
      value: 'ML',
      label: 'ML — Mililitro'
    },
    {
      value: 'CX',
      label: 'CX — Caixa'
    }
  ];


  // ======================================================
  // GUARDAR PRODUTO
  // ======================================================

  const handleSubmit = async () => {

    setError('');


    if (
      !form.name ||
      form.price === '' ||
      form.costPrice === '' ||
      form.stock === ''
    ) {

      setError(
        'Preencha todos os campos obrigatórios.'
      );

      return;

    }


    // ==================================================
    // VALIDAR NÚMEROS
    // ==================================================

    const price =
      Number(form.price);

    const costPrice =
      Number(form.costPrice);

    const stock =
      Number(form.stock);


    if (
      !Number.isFinite(price) ||
      price < 0
    ) {

      setError(
        'Preço de venda inválido.'
      );

      return;

    }


    if (
      !Number.isFinite(costPrice) ||
      costPrice < 0
    ) {

      setError(
        'Preço de custo inválido.'
      );

      return;

    }


    if (
      !Number.isFinite(stock) ||
      stock < 0
    ) {

      setError(
        'Stock inválido.'
      );

      return;

    }


    // ==================================================
    // UNIDADE
    // ==================================================

    const unit =
      form.unit || 'UN';


    // UN e CX precisam de números inteiros

    if (
      (unit === 'UN' || unit === 'CX') &&
      !Number.isInteger(stock)
    ) {

      setError(
        `O stock para ${unit} deve ser um número inteiro.`
      );

      return;

    }


    try {

      setLoading(true);


      // ==================================================
      // GARANTIR QUE O FORM ESTÁ COMPLETO
      // ==================================================

      setForm({

        ...form,

        price,

        costPrice,

        stock,

        unit,

        expiryDate:
          form.expiryDate || ''

      });


      // ==================================================
      // CRIAR PRODUTO
      // ==================================================

      await addProduct();


      // ==================================================
      // LIMPAR FORMULÁRIO
      // ==================================================

      setForm({

        name: '',

        price: '',

        costPrice: '',

        stock: '',

        unit: 'UN',

        expiryDate: ''

      });


      setOpen(false);


    } catch (err) {

      console.error(
        'Erro ao criar produto:',
        err
      );


      setError(
        err?.message ||
        'Erro ao criar produto.'
      );


    } finally {

      setLoading(false);

    }

  };


  // ======================================================
  // CANCELAR
  // ======================================================

  const handleCancel = () => {

    setForm({

      name: '',

      price: '',

      costPrice: '',

      stock: '',

      unit: 'UN',

      expiryDate: ''

    });


    setError('');

    setOpen(false);

  };


  // ======================================================
  // TEXTO DA UNIDADE
  // ======================================================

  const selectedUnit =
    form.unit || 'UN';


  const isDecimalUnit =
    selectedUnit === 'KG' ||
    selectedUnit === 'G' ||
    selectedUnit === 'L' ||
    selectedUnit === 'ML';


  return (

    <div>


      {/* ==================================================
      BOTÃO ABRIR
      ================================================== */}

      {!open && (

        <button

          onClick={() =>
            setOpen(true)
          }

          style={{

            padding:
              '12px 22px',

            borderRadius:
              12,

            border:
              'none',

            cursor:
              'pointer',

            background:
              'linear-gradient(135deg,#22c55e,#15803d)',

            color:
              '#fff',

            fontWeight:
              'bold',

            fontSize:
              15,

            boxShadow:
              '0 8px 20px rgba(34,197,94,0.35)'

          }}

        >

          ➕ Cadastrar Produto

        </button>

      )}


      {/* ==================================================
      FORMULÁRIO
      ================================================== */}

      {open && (

        <div
          style={styles.form}
        >


          {/* ==================================================
          PRODUTO
          ================================================== */}

          <input

            style={styles.input}

            placeholder="Produto"

            value={
              form.name || ''
            }

            onChange={(e) =>

              setForm({

                ...form,

                name:
                  e.target.value

              })

            }

          />


          {/* ==================================================
          PREÇO DE CUSTO
          ================================================== */}

          <input

            style={styles.input}

            type="number"

            min="0"

            step="0.01"

            placeholder="Preço de Custo"

            value={
              form.costPrice ?? ''
            }

            onChange={(e) =>

              setForm({

                ...form,

                costPrice:
                  e.target.value

              })

            }

          />


          {/* ==================================================
          PREÇO DE VENDA
          ================================================== */}

          <input

            style={styles.input}

            type="number"

            min="0"

            step="0.01"

            placeholder="Preço de Venda"

            value={
              form.price ?? ''
            }

            onChange={(e) =>

              setForm({

                ...form,

                price:
                  e.target.value

              })

            }

          />


          {/* ==================================================
          UNIDADE DE VENDA
          ================================================== */}

          <div
            style={{
              marginTop: 8
            }}
          >

            <label
              style={{
                display: 'block',
                marginBottom: 7,
                fontSize: 13,
                fontWeight: 'bold',
                color: '#cbd5e1'
              }}
            >

              📏 Unidade de Venda

            </label>


            <select

              style={{

                ...styles.input,

                width:
                  '100%',

                boxSizing:
                  'border-box',

                cursor:
                  'pointer'

              }}

              value={
                selectedUnit
              }

              onChange={(e) =>

                setForm({

                  ...form,

                  unit:
                    e.target.value

                })

              }

            >

              {units.map((item) => (

                <option
                  key={item.value}
                  value={item.value}
                >

                  {item.label}

                </option>

              ))}

            </select>


            <small
              style={{
                display: 'block',
                marginTop: 5,
                color: '#94a3b8',
                fontSize: 11
              }}
            >

              {isDecimalUnit

                ? `Este produto pode utilizar quantidades decimais, por exemplo 0,750 ${selectedUnit}.`

                : `Este produto será vendido em ${selectedUnit === 'UN' ? 'unidades' : 'caixas'}.`

              }

            </small>

          </div>


          {/* ==================================================
          ESTOQUE
          ================================================== */}

          <div
            style={{
              marginTop: 8
            }}
          >

            <label
              style={{
                display: 'block',
                marginBottom: 7,
                fontSize: 13,
                fontWeight: 'bold',
                color: '#cbd5e1'
              }}
            >

              📦 Stock Inicial
              {' '}
              ({selectedUnit})

            </label>


            <input

              style={styles.input}

              type="number"

              min="0"

              step={
                isDecimalUnit
                  ? '0.001'
                  : '1'
              }

              placeholder={
                isDecimalUnit
                  ? `Ex.: 50.500 ${selectedUnit}`
                  : `Ex.: 50 ${selectedUnit}`
              }

              value={
                form.stock ?? ''
              }

              onChange={(e) =>

                setForm({

                  ...form,

                  stock:
                    e.target.value

                })

              }

            />


            <small
              style={{
                display: 'block',
                marginTop: 5,
                color: '#94a3b8',
                fontSize: 11
              }}
            >

              {isDecimalUnit

                ? `Exemplo: 50,500 ${selectedUnit}`

                : `Exemplo: 50 ${selectedUnit}`

              }

            </small>

          </div>


          {/* ==================================================
          VALIDADE
          ================================================== */}

          <div
            style={{
              marginTop: 10
            }}
          >

            <label
              style={{
                display: 'block',
                marginBottom: 7,
                fontSize: 13,
                fontWeight: 'bold',
                color: '#cbd5e1'
              }}
            >

              📅 Data de Validade

            </label>


            <input

              style={{

                ...styles.input,

                width:
                  '100%',

                boxSizing:
                  'border-box'

              }}

              type="date"

              value={
                form.expiryDate || ''
              }

              onChange={(e) =>

                setForm({

                  ...form,

                  expiryDate:
                    e.target.value

                })

              }

            />


            <small
              style={{
                display: 'block',
                marginTop: 5,
                color: '#94a3b8',
                fontSize: 11
              }}
            >

              Opcional — será usada para
              avisos de produtos próximos
              da validade.

            </small>

          </div>


          {/* ==================================================
          RESUMO
          ================================================== */}

          <div
            style={{

              marginTop: 15,

              padding: 12,

              borderRadius: 10,

              background:
                'rgba(15,23,42,0.65)',

              border:
                '1px solid #334155',

              color:
                '#e2e8f0',

              fontSize:
                13

            }}
          >

            <strong>
              Resumo:
            </strong>

            <div
              style={{
                marginTop: 5
              }}
            >

              Venda:
              {' '}
              {Number(
                form.price || 0
              ).toLocaleString()}
              {' '}
              MZN / {selectedUnit}

            </div>

            <div
              style={{
                marginTop: 3
              }}
            >

              Stock:
              {' '}
              {Number(
                form.stock || 0
              ).toLocaleString()}
              {' '}
              {selectedUnit}

            </div>

          </div>


          {/* ==================================================
          BOTÕES
          ================================================== */}

          <div
            style={{

              display:
                'flex',

              gap:
                10,

              flexWrap:
                'wrap',

              marginTop:
                8

            }}
          >


            {/* GUARDAR */}

            <button

              style={{

                ...styles.button,

                opacity:
                  loading
                    ? 0.6
                    : 1,

                cursor:
                  loading
                    ? 'not-allowed'
                    : 'pointer'

              }}

              onClick={
                handleSubmit
              }

              disabled={
                loading
              }

            >

              {loading

                ?

                '⏳ A criar...'

                :

                '💾 Guardar Produto'

              }

            </button>


            {/* CANCELAR */}

            <button

              onClick={
                handleCancel
              }

              style={{

                padding:
                  '10px 18px',

                borderRadius:
                  10,

                border:
                  'none',

                cursor:
                  'pointer',

                background:
                  'linear-gradient(135deg,#ef4444,#991b1b)',

                color:
                  '#fff',

                fontWeight:
                  'bold'

              }}

            >

              ❌ Cancelar

            </button>


          </div>


          {/* ==================================================
          ERRO
          ================================================== */}

          {error && (

            <p
              style={{
                color:
                  '#ef4444',

                marginTop:
                  10,

                fontWeight:
                  'bold'
              }}
            >

              {error}

            </p>

          )}

        </div>

      )}

    </div>

  );

}
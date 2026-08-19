'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';


export default function FornecedoresPage() {


  const router = useRouter();


  const [suppliers, setSuppliers] = useState([]);

  const [products, setProducts] = useState([]);

  const [purchases, setPurchases] = useState([]);


  const [showSupplierForm, setShowSupplierForm] =
    useState(false);


  const [showPurchaseForm, setShowPurchaseForm] =
    useState(false);


  const [selectedSupplier, setSelectedSupplier] =
    useState(null);


  const [search, setSearch] = useState('');


  const [loading, setLoading] = useState(false);


  const [error, setError] = useState('');


  const [supplierForm, setSupplierForm] = useState({

    name: '',

    contactPerson: '',

    phone: '',

    whatsapp: '',

    email: '',

    address: '',

    nuit: '',

    notes: ''

  });


  const [purchaseForm, setPurchaseForm] = useState({

    supplierId: '',

    productId: '',

    quantity: '',

    costPrice: ''

  });



  // ==================================================
  // CARREGAR DADOS
  // ==================================================

  const loadData = async () => {

    try {

      const suppliersRes =
        await fetch('/api/suppliers');

      const suppliersData =
        await suppliersRes.json();


      if (Array.isArray(suppliersData)) {

        setSuppliers(suppliersData);

      }


      const productsRes =
        await fetch('/api/products');

      const productsData =
        await productsRes.json();


      if (Array.isArray(productsData)) {

        setProducts(productsData);

      }


      const purchasesRes =
        await fetch('/api/purchases');

      const purchasesData =
        await purchasesRes.json();


      if (Array.isArray(purchasesData)) {

        setPurchases(purchasesData);

      }


    } catch (err) {

      console.error(err);

      setError(
        'Erro ao carregar dados'
      );

    }

  };



  useEffect(() => {

    loadData();

  }, []);



  // ==================================================
  // CADASTRAR FORNECEDOR
  // ==================================================

  const handleAddSupplier = async () => {

    setError('');


    if (!supplierForm.name.trim()) {

      setError(
        'Digite o nome do fornecedor'
      );

      return;

    }


    try {

      setLoading(true);


      const res =
        await fetch('/api/suppliers', {

          method: 'POST',

          headers: {

            'Content-Type':
              'application/json'

          },

          body:
            JSON.stringify(supplierForm)

        });


      const data =
        await res.json();


      if (!res.ok) {

        setError(
          data.error ||
          'Erro ao criar fornecedor'
        );

        return;

      }


      setSuppliers(prev => [

        ...prev,

        data

      ]);


      setSupplierForm({

        name: '',

        contactPerson: '',

        phone: '',

        whatsapp: '',

        email: '',

        address: '',

        nuit: '',

        notes: ''

      });


      setShowSupplierForm(false);


    } catch (err) {

      console.error(err);

      setError(
        'Erro ao criar fornecedor'
      );

    } finally {

      setLoading(false);

    }

  };



  // ==================================================
  // REGISTRAR COMPRA
  // ==================================================

  const handleAddPurchase = async () => {

    setError('');


    if (

      !purchaseForm.supplierId ||

      !purchaseForm.productId ||

      !purchaseForm.quantity ||

      purchaseForm.costPrice === ''

    ) {

      setError(
        'Preencha todos os campos da compra'
      );

      return;

    }


    try {

      setLoading(true);


      const res =
        await fetch('/api/purchases', {

          method: 'POST',

          headers: {

            'Content-Type':
              'application/json'

          },

          body:
            JSON.stringify(purchaseForm)

        });


      const data =
        await res.json();


      if (!res.ok) {

        setError(
          data.error ||
          'Erro ao registrar compra'
        );

        return;

      }


      setPurchases(prev => [

        data,

        ...prev

      ]);


      setPurchaseForm({

        supplierId: '',

        productId: '',

        quantity: '',

        costPrice: ''

      });


      setShowPurchaseForm(false);


      await loadData();


    } catch (err) {

      console.error(err);

      setError(
        'Erro ao registrar compra'
      );

    } finally {

      setLoading(false);

    }

  };



  // ==================================================
  // SELECIONAR FORNECEDOR
  // ==================================================

  const openSupplier = (supplier) => {

    setSelectedSupplier(supplier);

  };



  // ==================================================
  // FILTRO
  // ==================================================

  const filteredSuppliers =
    suppliers.filter(supplier =>

      supplier.name
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )

    );



  // ==================================================
  // HISTÓRICO DO FORNECEDOR
  // ==================================================

  const supplierPurchases =
    selectedSupplier

      ?

      purchases.filter(

        purchase =>

          purchase.supplierId ===
          selectedSupplier.id

      )

      :

      [];



  const supplierTotal =
    supplierPurchases.reduce(

      (total, purchase) =>

        total +
        Number(purchase.total || 0),

      0

    );



  // ==================================================
  // TOTAL GERAL COMPRADO
  // ==================================================

  const totalPurchases =
    purchases.reduce(

      (total, purchase) =>

        total +
        Number(purchase.total || 0),

      0

    );



  return (

    <main

      style={{

        minHeight: '100vh',

        padding: 25,

        background:
          'linear-gradient(135deg,#0f172a,#1e293b,#020617)',

        color: '#fff',

        fontFamily: 'Arial',

        boxSizing: 'border-box'

      }}

    >


      {/* ==================================================
      HEADER
      ================================================== */}


      <div

        style={{

          display: 'flex',

          justifyContent:
            'space-between',

          alignItems: 'center',

          gap: 15,

          marginBottom: 25,

          flexWrap: 'wrap'

        }}

      >

        <div>

          <h1

            style={{

              margin: 0,

              fontSize: 28

            }}

          >

            🏢 Gestão de Fornecedores

          </h1>


          <p

            style={{

              opacity: .7,

              marginBottom: 0

            }}

          >

            Fornecedores, compras e histórico

          </p>

        </div>


        <div

          style={{

            display: 'flex',

            gap: 10,

            flexWrap: 'wrap'

          }}

        >

          <button

            onClick={() =>
              setShowSupplierForm(true)
            }

            style={buttonStyle('#16a34a')}

          >

            ➕ Novo Fornecedor

          </button>


          <button

            onClick={() =>
              setShowPurchaseForm(true)
            }

            style={buttonStyle('#2563eb')}

          >

            🛒 Registrar Compra

          </button>


          <button

            onClick={() =>
              router.push('/dashboard')
            }

            style={buttonStyle('#475569')}

          >

            ⬅ Dashboard

          </button>

        </div>

      </div>



      {/* ==================================================
      CARDS
      ================================================== */}


      <div

        style={{

          display: 'grid',

          gridTemplateColumns:
            'repeat(auto-fit,minmax(200px,1fr))',

          gap: 15,

          marginBottom: 25

        }}

      >

        <div style={cardStyle('#22c55e')}>

          <h3>

            🏢 Fornecedores

          </h3>

          <strong
            style={{
              fontSize: 25
            }}
          >

            {suppliers.length}

          </strong>

        </div>


        <div style={cardStyle('#3b82f6')}>

          <h3>

            🛒 Compras

          </h3>

          <strong
            style={{
              fontSize: 25
            }}
          >

            {purchases.length}

          </strong>

        </div>


        <div style={cardStyle('#f59e0b')}>

          <h3>

            💰 Total Comprado

          </h3>

          <strong
            style={{
              fontSize: 25
            }}
          >

            {totalPurchases.toLocaleString()}

            {' '}

            MZN

          </strong>

        </div>

      </div>



      {/* ==================================================
      ERRO
      ================================================== */}


      {error && (

        <div

          style={{

            padding: 15,

            marginBottom: 20,

            borderRadius: 12,

            background:
              'rgba(239,68,68,.15)',

            border:
              '1px solid rgba(239,68,68,.30)',

            color: '#fca5a5'

          }}

        >

          ⚠ {error}

        </div>

      )}



      {/* ==================================================
      PESQUISA
      ================================================== */}


      <div

        style={{

          marginBottom: 20

        }}

      >

        <input

          value={search}

          onChange={e =>
            setSearch(e.target.value)
          }

          placeholder="🔍 Pesquisar fornecedor..."

          style={inputStyle()}

        />

      </div>



      {/* ==================================================
      LISTA DE FORNECEDORES
      ================================================== */}


      <section

        style={sectionStyle()}

      >

        <div

          style={{

            display: 'flex',

            justifyContent:
              'space-between',

            alignItems: 'center',

            gap: 10,

            flexWrap: 'wrap',

            marginBottom: 20

          }}

        >

          <div>

            <h2
              style={{
                margin: 0
              }}
            >

              📋 Fornecedores

            </h2>

            <p
              style={{
                opacity: .65,
                marginBottom: 0
              }}
            >

              {filteredSuppliers.length}
              {' '}
              fornecedor(es)

            </p>

          </div>

        </div>


        <div

          style={{

            display: 'grid',

            gridTemplateColumns:
              'repeat(auto-fit,minmax(280px,1fr))',

            gap: 15

          }}

        >

          {filteredSuppliers.map(supplier => (

            <div

              key={supplier.id}

              style={{

                padding: 20,

                borderRadius: 18,

                background:
                  'linear-gradient(135deg,#1e293b,#0f172a)',

                border:
                  '1px solid rgba(255,255,255,.08)',

                boxShadow:
                  '0 10px 30px rgba(0,0,0,.2)'

              }}

            >

              <h3>

                🏢 {supplier.name}

              </h3>


              <p>

                👤 Contacto:

                {' '}

                {supplier.contactPerson || '—'}

              </p>


              <p>

                📞 Telefone:

                {' '}

                {supplier.phone || '—'}

              </p>


              <p>

                📱 WhatsApp:

                {' '}

                {supplier.whatsapp || '—'}

              </p>


              <p>

                📧 Email:

                {' '}

                {supplier.email || '—'}

              </p>


              <p>

                📍 Endereço:

                {' '}

                {supplier.address || '—'}

              </p>


              <p>

                🧾 NUIT:

                {' '}

                {supplier.nuit || '—'}

              </p>


              <button

                onClick={() =>
                  openSupplier(supplier)
                }

                style={{

                  width: '100%',

                  marginTop: 10,

                  padding: 12,

                  border: 'none',

                  borderRadius: 12,

                  background:
                    'linear-gradient(135deg,#2563eb,#1d4ed8)',

                  color: '#fff',

                  fontWeight: 'bold',

                  cursor: 'pointer'

                }}

              >

                📜 Ver Histórico

              </button>

            </div>

          ))}


          {filteredSuppliers.length === 0 && (

            <div

              style={{

                padding: 30,

                textAlign: 'center',

                borderRadius: 18,

                background:
                  'rgba(255,255,255,.04)'

              }}

            >

              <h3>

                📭 Nenhum fornecedor encontrado

              </h3>

              <p
                style={{
                  opacity: .65
                }}
              >

                Cadastre o primeiro fornecedor.

              </p>

            </div>

          )}

        </div>

      </section>



      {/* ==================================================
      HISTÓRICO
      ================================================== */}


      {selectedSupplier && (

        <section

          style={sectionStyle()}

        >

          <div

            style={{

              display: 'flex',

              justifyContent:
                'space-between',

              alignItems: 'center',

              gap: 10,

              flexWrap: 'wrap'

            }}

          >

            <div>

              <h2>

                📜 Histórico de Compras

              </h2>

              <p>

                🏢 {selectedSupplier.name}

              </p>

            </div>


            <button

              onClick={() =>
                setSelectedSupplier(null)
              }

              style={buttonStyle('#dc2626')}

            >

              ❌ Fechar

            </button>

          </div>


          <div

            style={{

              marginTop: 20,

              overflowX: 'auto',

              width: '100%'

            }}

          >

            {supplierPurchases.length === 0 ? (

              <div

                style={{

                  padding: 25,

                  textAlign: 'center',

                  borderRadius: 15,

                  background:
                    'rgba(255,255,255,.04)'

                }}

              >

                📭 Este fornecedor ainda não possui compras.

              </div>

            ) : (

              <table

                style={{

                  width: '100%',

                  borderCollapse: 'collapse',

                  minWidth: 650

                }}

              >

                <thead>

                  <tr>

                    <th style={thStyle}>
                      Data
                    </th>

                    <th style={thStyle}>
                      Produto
                    </th>

                    <th style={thStyle}>
                      Quantidade
                    </th>

                    <th style={thStyle}>
                      Preço de Custo
                    </th>

                    <th style={thStyle}>
                      Total
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {supplierPurchases.map(
                    purchase => (

                      <tr
                        key={purchase.id}
                      >

                        <td style={tdStyle}>

                          {new Date(
                            purchase.createdAt
                          ).toLocaleDateString(
                            'pt-PT'
                          )}

                        </td>


                        <td style={tdStyle}>

                          {purchase.product?.name ||
                            'Produto'}

                        </td>


                        <td style={tdStyle}>

                          {purchase.quantity}

                        </td>


                        <td style={tdStyle}>

                          {Number(
                            purchase.costPrice
                          ).toLocaleString()}

                          {' '}

                          MZN

                        </td>


                        <td style={tdStyle}>

                          {Number(
                            purchase.total
                          ).toLocaleString()}

                          {' '}

                          MZN

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            )}

          </div>


          <div

            style={{

              marginTop: 20,

              padding: 18,

              borderRadius: 15,

              background:
                'rgba(34,197,94,.10)',

              border:
                '1px solid rgba(34,197,94,.25)'

            }}

          >

            <strong>

              💰 Total comprado deste fornecedor:

              {' '}

              {supplierTotal.toLocaleString()}

              {' '}

              MZN

            </strong>

          </div>

        </section>

      )}



      {/* ==================================================
      FORMULÁRIO FORNECEDOR
      ================================================== */}


      {showSupplierForm && (

        <Modal>

          <h2>

            🏢 Cadastrar Fornecedor

          </h2>


          <input

            placeholder="Nome do fornecedor *"

            value={supplierForm.name}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                name: e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            placeholder="Pessoa de contacto"

            value={supplierForm.contactPerson}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                contactPerson:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            placeholder="Telefone"

            value={supplierForm.phone}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                phone:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            placeholder="WhatsApp"

            value={supplierForm.whatsapp}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                whatsapp:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            type="email"

            placeholder="Email"

            value={supplierForm.email}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                email:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            placeholder="Endereço"

            value={supplierForm.address}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                address:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            placeholder="NUIT"

            value={supplierForm.nuit}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                nuit:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <textarea

            placeholder="Observações"

            value={supplierForm.notes}

            onChange={e =>
              setSupplierForm({

                ...supplierForm,

                notes:
                  e.target.value

              })
            }

            style={{

              ...inputStyle(),

              minHeight: 80,

              resize: 'vertical'

            }}

          />


          <div

            style={{

              display: 'flex',

              gap: 10,

              flexWrap: 'wrap'

            }}

          >

            <button

              onClick={handleAddSupplier}

              disabled={loading}

              style={buttonStyle('#16a34a')}

            >

              {loading
                ? '⏳ A guardar...'
                : '💾 Guardar Fornecedor'}

            </button>


            <button

              onClick={() =>
                setShowSupplierForm(false)
              }

              style={buttonStyle('#dc2626')}

            >

              ❌ Cancelar

            </button>

          </div>

        </Modal>

      )}



      {/* ==================================================
      FORMULÁRIO COMPRA
      ================================================== */}


      {showPurchaseForm && (

        <Modal>

          <h2>

            🛒 Registrar Compra

          </h2>


          <select

            value={purchaseForm.supplierId}

            onChange={e =>
              setPurchaseForm({

                ...purchaseForm,

                supplierId:
                  e.target.value

              })
            }

            style={inputStyle()}

          >

            <option value="">

              Selecionar fornecedor

            </option>


            {suppliers.map(supplier => (

              <option

                key={supplier.id}

                value={supplier.id}

              >

                {supplier.name}

              </option>

            ))}

          </select>


          <select

            value={purchaseForm.productId}

            onChange={e => {

              const productId =
                e.target.value;

              const product =
                products.find(

                  p =>
                    p.id ===
                    Number(productId)

                );


              setPurchaseForm({

                ...purchaseForm,

                productId,

                costPrice:
                  product
                    ? product.costPrice || ''
                    : ''

              });

            }}

            style={inputStyle()}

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

              </option>

            ))}

          </select>


          <input

            type="number"

            min="1"

            placeholder="Quantidade"

            value={purchaseForm.quantity}

            onChange={e =>
              setPurchaseForm({

                ...purchaseForm,

                quantity:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          <input

            type="number"

            min="0"

            placeholder="Preço de Custo por unidade"

            value={purchaseForm.costPrice}

            onChange={e =>
              setPurchaseForm({

                ...purchaseForm,

                costPrice:
                  e.target.value

              })
            }

            style={inputStyle()}

          />


          {purchaseForm.quantity &&
            purchaseForm.costPrice !== '' && (

              <div

                style={{

                  padding: 15,

                  borderRadius: 12,

                  background:
                    'rgba(37,99,235,.12)',

                  border:
                    '1px solid rgba(37,99,235,.25)'

                }}

              >

                <strong>

                  💰 Total da Compra:

                  {' '}

                  {(
                    Number(
                      purchaseForm.quantity
                    ) *

                    Number(
                      purchaseForm.costPrice
                    )

                  ).toLocaleString()}

                  {' '}

                  MZN

                </strong>

              </div>

            )}


          <div

            style={{

              display: 'flex',

              gap: 10,

              flexWrap: 'wrap'

            }}

          >

            <button

              onClick={handleAddPurchase}

              disabled={loading}

              style={buttonStyle('#2563eb')}

            >

              {loading
                ? '⏳ A registrar...'
                : '💾 Registrar Compra'}

            </button>


            <button

              onClick={() =>
                setShowPurchaseForm(false)
              }

              style={buttonStyle('#dc2626')}

            >

              ❌ Cancelar

            </button>

          </div>

        </Modal>

      )}

    </main>

  );

}



// ======================================================
// COMPONENTE MODAL
// ======================================================

function Modal({ children }) {

  return (

    <div

      style={{

        position: 'fixed',

        inset: 0,

        zIndex: 2000,

        background:
          'rgba(0,0,0,.75)',

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        padding: 20,

        overflowY: 'auto'

      }}

    >

      <div

        style={{

          width: '100%',

          maxWidth: 550,

          padding: 25,

          borderRadius: 22,

          background:
            'linear-gradient(135deg,#1e293b,#0f172a)',

          boxShadow:
            '0 25px 70px rgba(0,0,0,.5)',

          display: 'flex',

          flexDirection: 'column',

          gap: 12

        }}

      >

        {children}

      </div>

    </div>

  );

}



// ======================================================
// ESTILO DAS SEÇÕES
// ======================================================

function sectionStyle() {

  return {

    padding: 20,

    marginBottom: 25,

    borderRadius: 20,

    background:
      'rgba(255,255,255,0.05)',

    border:
      '1px solid rgba(255,255,255,0.08)',

    boxShadow:
      '0 15px 40px rgba(0,0,0,.20)'

  };

}



// ======================================================
// ESTILO DOS INPUTS
// ======================================================

function inputStyle() {

  return {

    width: '100%',

    boxSizing: 'border-box',

    padding: 13,

    borderRadius: 12,

    border:
      '1px solid rgba(255,255,255,.10)',

    background: '#fff',

    color: '#111827',

    fontSize: 15,

    outline: 'none'

  };

}



// ======================================================
// ESTILO DOS BOTÕES
// ======================================================

function buttonStyle(background) {

  return {

    padding: '12px 18px',

    borderRadius: 12,

    border: 'none',

    cursor: 'pointer',

    background,

    color: '#fff',

    fontWeight: 'bold',

    fontSize: 14

  };

}



// ======================================================
// ESTILO DOS CARDS
// ======================================================

function cardStyle(color) {

  return {

    background:
      'linear-gradient(135deg,#1e293b,#0f172a)',

    padding: 20,

    borderRadius: 16,

    borderLeft:
      `4px solid ${color}`,

    boxShadow:
      '0 10px 30px rgba(0,0,0,.25)'

  };

}



// ======================================================
// ESTILO DA TABELA
// ======================================================

const thStyle = {

  padding: 12,

  textAlign: 'left',

  borderBottom:
    '1px solid rgba(255,255,255,.10)',

  whiteSpace: 'nowrap'

};



const tdStyle = {

  padding: 12,

  borderBottom:
    '1px solid rgba(255,255,255,.06)',

  whiteSpace: 'nowrap'

};
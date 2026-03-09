import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import { Button, Card, Input, Table } from '../../components/ui'
import grid from '../../styles/grid.module.css'
import { downloadCsv } from '../../utils/csv'

const StoreCatalog = () => {
  const navigate = useNavigate()
  const { id: storeId } = useParams()
  const [storeName, setStoreName] = useState('')
  const [products, setProducts] = useState([])
  const [catalogState, setCatalogState] = useState({})
  const [currentCatalog, setCurrentCatalog] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadAll = useCallback(async () => {
    try {
      setError('')
      const [productsResponse, catalogResponse, storesResponse] = await Promise.all([
        api.get('/api/vendor/products'),
        api.get(`/api/vendor/stores/${storeId}/catalog`),
        api.get('/api/vendor/stores'),
      ])

      const productsList = productsResponse.data?.data || []
      const catalogList = catalogResponse.data?.data || []
      const vendorStores = storesResponse.data?.data || []
      const currentStore = vendorStores.find((store) => Number(store.id) === Number(storeId))
      setStoreName(currentStore?.name || '')

      setProducts(productsList)
      setCurrentCatalog(catalogList)

      const initialState = {}
      productsList.forEach((product) => {
        const current = catalogList.find((item) => Number(item.product_id) === Number(product.id))
        const quantityValue = current ? Number(current.quantity ?? 0) : 0
        initialState[product.id] = {
          price: current ? String(current.price) : '',
          quantity: current ? String(current.quantity ?? 0) : '',
          active: quantityValue > 0,
        }
      })

      setCatalogState(initialState)
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les produits')
    }
  }, [storeId])

  useEffect(() => {
    if (storeId) {
      loadAll()
    }
  }, [storeId, loadAll])

  const handleChange = (productId, patch) => {
    setCatalogState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        ...patch,
      },
    }))
  }

  const submitCatalog = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    const body = products
      .filter((product) => {
        const entry = catalogState[product.id]
        return entry
          && entry.price !== ''
          && !Number.isNaN(Number(entry.price))
          && entry.quantity !== ''
          && !Number.isNaN(Number(entry.quantity))
      })
      .map((product) => ({
        quantity: Number(catalogState[product.id].quantity),
        productId: product.id,
        price: Number(catalogState[product.id].price),
        active: Number(catalogState[product.id].quantity) > 0 ? 1 : 0,
      }))

    try {
      await api.post(`/api/vendor/stores/${storeId}/catalog`, { items: body })
      setMessage('Catalogue magasin mis à jour')
      await loadAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur pendant la mise à jour du catalogue')
    }
  }

  const handleDownloadStoreProducts = () => {
    downloadCsv({
      fileName: `magasin-${storeId}-produits-envoyes.csv`,
      columns: [
        { key: 'product_id', label: 'Produit ID' },
        { key: 'name', label: 'Produit' },
        { key: 'unit', label: 'Unite' },
        { key: 'price', label: 'Prix' },
        { key: 'quantity', label: 'Quantite envoyee' },
        { key: 'active', label: 'Statut' },
      ],
      rows: currentCatalog.map((item) => ({
        product_id: item.product_id,
        name: item.name,
        unit: item.unit,
        price: item.price,
        quantity: item.quantity,
        active: Number(item.active) === 1 ? 'Actif' : 'Inactif',
      })),
    })
  }

  return (
    <Card title={`Vendeur - ${storeName || `Magasin #${storeId}`}`}>
      <form onSubmit={submitCatalog} style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
        <Input label="Magasin ID" value={storeId || ''} disabled />
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="submit">Envoyer</Button>
          <Button type="button" variant="secondary" onClick={() => navigate(`/vendor/stores/${storeId}/history`)}>
            Voir historique
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDownloadStoreProducts}
            disabled={currentCatalog.length === 0}
            title={currentCatalog.length === 0 ? 'Le magasin na pas encore recu de produits' : 'Telecharger les produits du magasin'}
          >
            Telecharger produits
          </Button>
        </div>
      </form>

      {message ? <p>{message}</p> : null}
      {error ? <p>{error}</p> : null}

      <div className={grid.grid2} style={{ marginBottom: 12 }}>
        {currentCatalog.map((item) => (
          <Card key={item.product_id} title={item.name}>
            <p style={{ margin: '4px 0' }}>Unité: {item.unit}</p>
            <p style={{ margin: '4px 0' }}>Prix: {item.price}</p>
            <p style={{ margin: '4px 0' }}>Quantité: {item.quantity}</p>
          </Card>
        ))}
      </div>

      <Table
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'name', label: 'Produit' },
          { key: 'unit', label: 'Unité' },
          {
            key: 'priceEdit',
            label: 'Prix',
            render: (row) => (
              <input
                type="number"
                min="0"
                step="0.01"
                value={catalogState[row.id]?.price ?? ''}
                onChange={(event) => handleChange(row.id, { price: event.target.value })}
                placeholder="0"
                style={{ width: 120 }}
              />
            ),
          },
          {
            key: 'quantityEdit',
            label: 'Quantité',
            render: (row) => (
              <input
                type="number"
                min="0"
                step="0.01"
                value={catalogState[row.id]?.quantity ?? ''}
                onChange={(event) => {
                  const quantity = event.target.value
                  const numericQuantity = Number(quantity)
                  handleChange(row.id, {
                    quantity,
                    active: !Number.isNaN(numericQuantity) && numericQuantity > 0,
                  })
                }}
                placeholder="0"
                style={{ width: 120 }}
              />
            ),
          },
          {
            key: 'active',
            label: 'Actif',
            render: (row) => {
              const isChecked = Boolean(catalogState[row.id]?.active)
              return (
                <input
                  type="checkbox"
                  className={`${grid.checkbox} ${isChecked ? grid.checkboxChecked : grid.checkboxUnchecked}`}
                  checked={isChecked}
                  readOnly
                  onClick={(event) => event.preventDefault()}
                />
              )
            },
          },
        ]}
        rows={products}
      />
    </Card>
  )
}

export default StoreCatalog

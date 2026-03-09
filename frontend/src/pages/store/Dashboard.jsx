import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { Button, Card, Input, Table } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import grid from '../../styles/grid.module.css'
import { formatDateTimeFr } from '../../utils/date'

const Dashboard = () => {
  const { user } = useAuth()
  const [catalog, setCatalog] = useState([])
  const [stocks, setStocks] = useState([])
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [quantities, setQuantities] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const storeTitle = user?.name || (user?.storeId ? `Magasin #${user.storeId}` : 'Mon magasin')

  const loadCatalog = async () => {
    try {
      const response = await api.get('/api/store/me/catalog')
      const list = response.data?.data || []
      setCatalog(list)

      const initialQuantities = {}
      list.forEach((item) => {
        initialQuantities[item.productId] = 0
      })
      setQuantities(initialQuantities)
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger le catalogue du magasin')
    }
  }

  const loadStocks = async (selectedDate) => {
    try {
      const response = await api.get('/api/store/me/stocks', {
        params: { date: selectedDate },
      })
      setStocks(response.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les stocks')
    }
  }

  useEffect(() => {
    loadCatalog()
  }, [])

  useEffect(() => {
    if (date) {
      loadStocks(date)
    }
  }, [date])

  const submitStocks = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    const items = Object.entries(quantities).map(([productId, quantity]) => ({
      productId: Number(productId),
      quantity: Number(quantity),
    }))

    try {
      await api.post('/api/store/me/stocks', { date, items })
      setMessage('Stocks enregistrés')
      loadStocks(date)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement des stocks')
    }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Card title={`Magasin - ${storeTitle} - Mon catalogue`}>
        <div className={grid.grid3} style={{ marginBottom: 12 }}>
          {catalog.map((item) => (
            <Card key={item.productId} title={item.productName}>
              <p style={{ margin: '4px 0' }}>Unité: {item.unit}</p>
              <p style={{ margin: '4px 0' }}>Prix: {item.price}</p>
              <p style={{ margin: '4px 0' }}>Quantité envoyée: {item.quantity}</p>
            </Card>
          ))}
        </div>

        <Table
          columns={[
            { key: 'productId', label: 'Produit ID' },
            { key: 'productName', label: 'Produit' },
            { key: 'unit', label: 'Unité' },
            { key: 'price', label: 'Prix' },
            { key: 'quantity', label: 'Quantité envoyée' },
          ]}
          rows={catalog}
        />
      </Card>

      <Card title={`Magasin - ${storeTitle} - Saisie des stocks du jour`}>
        <form onSubmit={submitStocks} style={{ display: 'grid', gap: 12 }}>
          <Input
            type="date"
            label="Date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />

          <div style={{ display: 'grid', gap: 8 }}>
            {catalog.map((item) => (
              <div key={item.productId} style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 12 }}>
                <span>{item.productName}</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={quantities[item.productId] ?? 0}
                  onChange={(event) =>
                    setQuantities((prev) => ({
                      ...prev,
                      [item.productId]: event.target.value,
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <Button type="submit">Enregistrer les stocks</Button>
        </form>

        {message ? <p>{message}</p> : null}
        {error ? <p>{error}</p> : null}
      </Card>

      <Card title={`Magasin - ${storeTitle} - Stocks par date`}>
        <Table
          columns={[
            { key: 'productId', label: 'Produit ID' },
            { key: 'productName', label: 'Produit' },
            { key: 'unit', label: 'Unité' },
            { key: 'quantity', label: 'Quantité' },
            {
              key: 'date',
              label: 'Date',
              render: (row) => formatDateTimeFr(row.date),
            },
          ]}
          rows={stocks}
        />
      </Card>
    </div>
  )
}

export default Dashboard

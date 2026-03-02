import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import { Button, Card, Input, Table } from '../../components/ui'
import grid from '../../styles/grid.module.css'

const StoreHistory = () => {
  const navigate = useNavigate()
  const { id: storeId } = useParams()
  const [storeName, setStoreName] = useState('')
  const [historyDate, setHistoryDate] = useState(new Date().toISOString().slice(0, 10))
  const [stocksHistory, setStocksHistory] = useState([])
  const [error, setError] = useState('')

  const loadStoreName = useCallback(async () => {
    try {
      const response = await api.get('/api/vendor/stores')
      const stores = response.data?.data || []
      const current = stores.find((store) => Number(store.id) === Number(storeId))
      setStoreName(current?.name || '')
    } catch {
      setStoreName('')
    }
  }, [storeId])

  const loadStocksHistory = useCallback(async (selectedDate) => {
    try {
      setError('')
      const response = await api.get(`/api/vendor/stores/${storeId}/stocks`, {
        params: selectedDate ? { date: selectedDate } : undefined,
      })
      setStocksHistory(response.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger l\'historique des stocks')
    }
  }, [storeId])

  useEffect(() => {
    if (storeId && historyDate) {
      loadStocksHistory(historyDate)
      loadStoreName()
    }
  }, [storeId, historyDate, loadStocksHistory, loadStoreName])

  return (
    <Card title={`Vendeur - Historique ${storeName || `Magasin #${storeId}`}`}>
      <div className={grid.grid3} style={{ marginBottom: 12 }}>
        <Input label="Magasin ID" value={storeId || ''} disabled />
        <Input
          type="date"
          label="Date"
          value={historyDate}
          onChange={(event) => setHistoryDate(event.target.value)}
        />
        <div style={{ display: 'flex', alignItems: 'end', gap: 8 }}>
          <Button type="button" variant="secondary" onClick={() => navigate(`/vendor/stores/${storeId}`)}>
            Retour catalogue
          </Button>
          <Button type="button" onClick={() => loadStocksHistory(historyDate)}>Rafraîchir</Button>
        </div>
      </div>

      {error ? <p>{error}</p> : null}

      <Table
        columns={[
          { key: 'product_id', label: 'Produit ID' },
          { key: 'name', label: 'Produit' },
          { key: 'unit', label: 'Unité' },
          { key: 'quantity', label: 'Quantité' },
          { key: 'date', label: 'Date' },
        ]}
        rows={stocksHistory}
        emptyMessage="Aucun stock saisi pour cette date"
      />
    </Card>
  )
}

export default StoreHistory

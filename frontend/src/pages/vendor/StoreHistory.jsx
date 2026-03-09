import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import { Button, Card, Input, Table } from '../../components/ui'
import grid from '../../styles/grid.module.css'
import { downloadCsv } from '../../utils/csv'
import { formatDateTimeFr } from '../../utils/date'

const StoreHistory = () => {
  const navigate = useNavigate()
  const { id: storeId } = useParams()
  const [storeName, setStoreName] = useState('')
  const [historyDate, setHistoryDate] = useState(new Date().toISOString().slice(0, 10))
  const [stocksHistory, setStocksHistory] = useState([])
  const [error, setError] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownloadHistory = async () => {
    try {
      setIsDownloading(true)
      setError('')

      const response = await api.get(`/api/vendor/stores/${storeId}/stocks`, {
        params: historyDate ? { date: historyDate } : undefined,
      })
      const rows = response.data?.data || []

      downloadCsv({
        fileName: `historique-magasin-${storeId}-${historyDate || 'date'}.csv`,
        columns: [
          { key: 'product_id', label: 'Produit ID' },
          { key: 'name', label: 'Produit' },
          { key: 'unit', label: 'Unite' },
          { key: 'quantity', label: 'Quantite' },
          { key: 'date', label: 'Date' },
        ],
        rows: rows.map((row) => ({
          product_id: row.product_id,
          name: row.name,
          unit: row.unit,
          quantity: row.quantity,
          date: formatDateTimeFr(row.date),
        })),
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de telecharger l\'historique pour cette date')
    } finally {
      setIsDownloading(false)
    }
  }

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
          <Button
            type="button"
            variant="secondary"
            onClick={handleDownloadHistory}
            disabled={isDownloading || stocksHistory.length === 0}
            title={stocksHistory.length === 0 ? 'Aucun produit envoye pour cette date' : 'Telecharger l\'historique'}
          >
            {isDownloading ? 'Telechargement...' : 'Telecharger CSV'}
          </Button>
        </div>
      </div>

      {error ? <p>{error}</p> : null}

      <Table
        columns={[
          { key: 'product_id', label: 'Produit ID' },
          { key: 'name', label: 'Produit' },
          { key: 'unit', label: 'Unité' },
          { key: 'quantity', label: 'Quantité' },
          {
            key: 'date',
            label: 'Date',
            render: (row) => formatDateTimeFr(row.date),
          },
        ]}
        rows={stocksHistory}
        emptyMessage="Aucun stock saisi pour cette date"
      />
    </Card>
  )
}

export default StoreHistory

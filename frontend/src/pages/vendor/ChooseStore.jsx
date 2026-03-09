import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { Badge, Button, Card, Table } from '../../components/ui'
import { downloadCsv } from '../../utils/csv'

const ChooseStore = () => {
  const navigate = useNavigate()
  const [stores, setStores] = useState([])
  const [error, setError] = useState('')

  const loadStores = async () => {
    try {
      setError('')
      const response = await api.get('/api/vendor/stores')
      setStores(response.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les magasins')
    }
  }

  useEffect(() => {
    loadStores()
  }, [])

  const handleDownloadStores = () => {
    downloadCsv({
      fileName: 'vendeur-magasins.csv',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Nom' },
        { key: 'city', label: 'Ville' },
        { key: 'active', label: 'Statut' },
      ],
      rows: stores.map((store) => ({
        id: store.id,
        name: store.name,
        city: store.city,
        active: store.active ? 'Actif' : 'Inactif',
      })),
    })
  }

  return (
    <Card
      title="Vendeur - Choisir un magasin"
      actions={(
        <Button type="button" variant="secondary" onClick={handleDownloadStores}>
          Telecharger CSV
        </Button>
      )}
    >
      {error ? <p>{error}</p> : null}
      <Table
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'name', label: 'Nom' },
          { key: 'city', label: 'Ville' },
          {
            key: 'active',
            label: 'Statut',
            render: (row) => (row.active ? <Badge tone="success">Actif</Badge> : <Badge tone="danger">Inactif</Badge>),
          },
          {
            key: 'action',
            label: 'Action',
            render: (row) => (
              <Button type="button" onClick={() => navigate(`/vendor/stores/${row.id}`)}>
                Choisir
              </Button>
            ),
          },
        ]}
        rows={stores}
      />
    </Card>
  )
}

export default ChooseStore

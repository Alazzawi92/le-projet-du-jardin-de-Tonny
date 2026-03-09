import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { Badge, Button, Card, Input, Table } from '../../components/ui'
import grid from '../../styles/grid.module.css'
import { downloadCsv } from '../../utils/csv'

const Stores = () => {
  const [stores, setStores] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ name: '', city: '', active: 1 })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadStores = async () => {
    try {
      setError('')
      const response = await api.get('/api/admin/stores?includeInactive=1')
      setStores(response.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les magasins')
    }
  }

  useEffect(() => {
    loadStores()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      if (editingId) {
        await api.put(`/api/admin/stores/${editingId}`, form)
        setMessage('Magasin mis à jour')
      } else {
        await api.post('/api/admin/stores', form)
        setMessage('Magasin créé')
      }

      setEditingId(null)
      setForm({ name: '', city: '', active: 1 })
      await loadStores()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur sur le formulaire magasin')
    }
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setForm({ name: row.name || '', city: row.city || '', active: row.active ? 1 : 0 })
  }

  const softDelete = async (id) => {
    try {
      setError('')
      await api.delete(`/api/admin/stores/${id}`)
      setMessage('Magasin désactivé')
      await loadStores()
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible')
    }
  }

  const hardDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression définitive de ce magasin ?')) {
      return
    }

    try {
      setError('')
      await api.delete(`/api/admin/stores/${id}/permanent`)
      setMessage('Magasin supprimé définitivement')
      await loadStores()
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression définitive impossible')
    }
  }

  const createStoreAccount = async (row) => {
    try {
      setError('')

      const defaultEmail = `magasin${row.id}@tonny.com`
      const name = window.prompt('Nom du compte MAGASIN', `Magasin ${row.name}`)
      if (!name) return

      const email = window.prompt('Email du compte MAGASIN', defaultEmail)
      if (!email) return

      const password = window.prompt('Mot de passe initial', 'Magasin123')
      if (!password) return

      await api.post(`/api/admin/stores/${row.id}/account`, {
        name,
        email,
        password,
      })

      setMessage('Compte MAGASIN créé')
      await loadStores()
    } catch (err) {
      setError(err.response?.data?.message || 'Création du compte impossible')
    }
  }

  const handleDownloadStores = () => {
    downloadCsv({
      fileName: 'admin-magasins.csv',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Nom' },
        { key: 'city', label: 'Ville' },
        { key: 'account', label: 'Compte' },
        { key: 'active', label: 'Statut' },
      ],
      rows: stores.map((store) => ({
        id: store.id,
        name: store.name,
        city: store.city,
        account: store.has_magasin_account ? 'Existe' : 'Absent',
        active: store.active ? 'Actif' : 'Inactif',
      })),
    })
  }

  return (
    <Card
      title="Admin - Magasins"
      actions={(
        <div style={{ display: 'flex', gap: 8 }}>
          <Badge>CRUD</Badge>
          <Button type="button" variant="secondary" onClick={handleDownloadStores}>
            Telecharger CSV
          </Button>
        </div>
      )}
    >
      <form onSubmit={handleSubmit} className={grid.grid3} style={{ marginBottom: 12 }}>
        <Input label="Nom" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required />
        <Input label="Ville" value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} required />
        <label className={grid.field}>
          <span className={grid.fieldLabel}>Actif</span>
          <select className={grid.select} value={form.active} onChange={(event) => setForm((prev) => ({ ...prev, active: Number(event.target.value) }))}>
            <option value={1}>Oui</option>
            <option value={0}>Non</option>
          </select>
        </label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'end' }}>
          <Button type="submit">{editingId ? 'Mettre à jour' : 'Créer'}</Button>
          {editingId ? (
            <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm({ name: '', city: '', active: 1 }) }}>
              Annuler
            </Button>
          ) : null}
        </div>
      </form>

      {message ? <p>{message}</p> : null}
      {error ? <p>{error}</p> : null}
      <Table
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'name', label: 'Nom' },
          { key: 'city', label: 'Ville' },
          {
            key: 'account',
            label: 'Compte',
            render: (row) => (
              row.has_magasin_account
                ? <Badge tone="success">Existe</Badge>
                : <Badge tone="warning">Absent</Badge>
            ),
          },
          {
            key: 'active',
            label: 'Statut',
            render: (row) => (row.active ? <Badge tone="success">Actif</Badge> : <Badge tone="danger">Inactif</Badge>),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="button" variant="secondary" onClick={() => startEdit(row)}>Modifier</Button>
                {!row.has_magasin_account ? (
                  <Button type="button" onClick={() => createStoreAccount(row)}>Créer compte</Button>
                ) : null}
                <Button type="button" variant="danger" onClick={() => softDelete(row.id)}>Désactiver</Button>
                <Button type="button" variant="danger" onClick={() => hardDelete(row.id)}>Supprimer</Button>
              </div>
            ),
          },
        ]}
        rows={stores}
      />
    </Card>
  )
}

export default Stores

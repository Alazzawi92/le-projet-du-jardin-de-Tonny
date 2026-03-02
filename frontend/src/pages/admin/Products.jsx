import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { Badge, Button, Card, Input, Table } from '../../components/ui'
import grid from '../../styles/grid.module.css'

const Products = () => {
  const [products, setProducts] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ name: '', unit: 'piece', active: 1 })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadProducts = async () => {
    try {
      setError('')
      const response = await api.get('/api/admin/products?includeInactive=1')
      setProducts(response.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les produits')
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      if (editingId) {
        await api.put(`/api/admin/products/${editingId}`, form)
        setMessage('Produit mis à jour')
      } else {
        await api.post('/api/admin/products', form)
        setMessage('Produit créé')
      }

      setEditingId(null)
      setForm({ name: '', unit: 'piece', active: 1 })
      await loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur sur le formulaire produit')
    }
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setForm({ name: row.name || '', unit: row.unit || 'piece', active: row.active ? 1 : 0 })
  }

  const softDelete = async (id) => {
    try {
      setError('')
      await api.delete(`/api/admin/products/${id}`)
      setMessage('Produit désactivé')
      await loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible')
    }
  }

  const hardDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression définitive de ce produit ?')) {
      return
    }

    try {
      setError('')
      await api.delete(`/api/admin/products/${id}/permanent`)
      setMessage('Produit supprimé définitivement')
      await loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression définitive impossible')
    }
  }

  return (
    <Card title="Admin - Produits" actions={<Badge>CRUD</Badge>}>
      <form onSubmit={handleSubmit} className={grid.grid3} style={{ marginBottom: 12 }}>
        <Input label="Nom" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required />
        <label className={grid.field}>
          <span className={grid.fieldLabel}>Unité</span>
          <select className={grid.select} value={form.unit} onChange={(event) => setForm((prev) => ({ ...prev, unit: event.target.value }))}>
            <option value="kg">kg</option>
            <option value="piece">piece</option>
            <option value="bunch">bunch</option>
            <option value="tray">tray</option>
          </select>
        </label>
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
            <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm({ name: '', unit: 'piece', active: 1 }) }}>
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
          { key: 'unit', label: 'Unité' },
          {
            key: 'active',
            label: 'Actif',
            render: (row) => (row.active ? <Badge tone="success">Oui</Badge> : <Badge tone="warning">Non</Badge>),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="button" variant="secondary" onClick={() => startEdit(row)}>Modifier</Button>
                <Button type="button" variant="danger" onClick={() => softDelete(row.id)}>Désactiver</Button>
                <Button type="button" variant="danger" onClick={() => hardDelete(row.id)}>Supprimer</Button>
              </div>
            ),
          },
        ]}
        rows={products}
      />
    </Card>
  )
}

export default Products

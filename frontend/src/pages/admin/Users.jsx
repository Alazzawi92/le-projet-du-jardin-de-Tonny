import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { Badge, Button, Card, Input, Table } from '../../components/ui'
import grid from '../../styles/grid.module.css'

const Users = () => {
  const [users, setUsers] = useState([])
  const [stores, setStores] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'VENDEUR', store_id: '', active: 1 })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadUsers = async () => {
    try {
      setError('')
      const response = await api.get('/api/admin/users?includeInactive=1')
      setUsers(response.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les utilisateurs')
    }
  }

  const loadStores = async () => {
    try {
      const response = await api.get('/api/admin/stores')
      setStores(response.data?.data || [])
    } catch {
      setStores([])
    }
  }

  useEffect(() => {
    loadUsers()
    loadStores()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        active: Number(form.active),
      }

      if (form.password) {
        payload.password = form.password
      }

      if (form.role === 'MAGASIN') {
        payload.store_id = Number(form.store_id)
      }

      if (editingId) {
        await api.put(`/api/admin/users/${editingId}`, payload)
        setMessage('Utilisateur mis à jour')
      } else {
        await api.post('/api/admin/users', payload)
        setMessage('Utilisateur créé')
      }

      setForm({ name: '', email: '', password: '', role: 'VENDEUR', store_id: '', active: 1 })
      setEditingId(null)
      await loadUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur sur le formulaire utilisateur')
    }
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setForm({
      name: row.name || '',
      email: row.email || '',
      password: '',
      role: row.role || 'VENDEUR',
      store_id: row.store_id || '',
      active: row.active ? 1 : 0,
    })
  }

  const softDelete = async (id) => {
    try {
      setError('')
      await api.delete(`/api/admin/users/${id}`)
      setMessage('Utilisateur désactivé')
      await loadUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible')
    }
  }

  const hardDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression définitive de cet utilisateur ?')) {
      return
    }

    try {
      setError('')
      await api.delete(`/api/admin/users/${id}/permanent`)
      setMessage('Utilisateur supprimé définitivement')
      await loadUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression définitive impossible')
    }
  }

  return (
    <Card title="Admin - Utilisateurs" actions={<Badge>CRUD</Badge>}>
      <form onSubmit={handleSubmit} className={grid.grid3} style={{ marginBottom: 12 }}>
        <Input label="Nom" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          required
        />
        <Input
          label={editingId ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}
          type="password"
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          required={!editingId}
        />

        <label className={grid.field}>
          <span className={grid.fieldLabel}>Rôle</span>
          <select className={grid.select} value={form.role} onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}>
            <option value="ADMIN">ADMIN</option>
            <option value="VENDEUR">VENDEUR</option>
            <option value="MAGASIN">MAGASIN</option>
          </select>
        </label>

        {form.role === 'MAGASIN' ? (
          <label className={grid.field}>
            <span className={grid.fieldLabel}>Magasin</span>
            <select className={grid.select} value={form.store_id} onChange={(event) => setForm((prev) => ({ ...prev, store_id: event.target.value }))} required>
              <option value="">-- sélectionner --</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
          </label>
        ) : null}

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
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingId(null)
                setForm({ name: '', email: '', password: '', role: 'VENDEUR', store_id: '', active: 1 })
              }}
            >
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
          { key: 'email', label: 'Email' },
          { key: 'store_id', label: 'Store ID' },
          {
            key: 'role',
            label: 'Rôle',
            render: (row) => <Badge>{row.role}</Badge>,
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
                <Button type="button" variant="danger" onClick={() => softDelete(row.id)}>Désactiver</Button>
                <Button type="button" variant="danger" onClick={() => hardDelete(row.id)}>Supprimer</Button>
              </div>
            ),
          },
        ]}
        rows={users}
      />
    </Card>
  )
}

export default Users

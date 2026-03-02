import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Button, Card, Input } from '../components/ui'
import '../App.css'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await api.post('/api/auth/forgot-password', { email })
      setMessage(response.data?.message || 'Si un compte existe, un email a été envoyé.')
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de traiter la demande')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="loginPage">
      <div className="loginCard">
        <Card title="Mot de passe oublié">
          <form style={{ display: 'grid', gap: 12 }} onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            {message ? <p style={{ color: 'var(--primary)', margin: 0 }}>{message}</p> : null}
            {error ? <p style={{ color: 'var(--danger)', margin: 0 }}>{error}</p> : null}
            <Button type="submit" disabled={loading}>{loading ? 'Envoi...' : 'Envoyer le lien'}</Button>
            <Link to="/login" className="authLink">Retour connexion</Link>
          </form>
        </Card>
      </div>
    </main>
  )
}

export default ForgotPassword

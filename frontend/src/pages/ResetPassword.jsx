import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import { Button, Card, Input } from '../components/ui'
import '../App.css'

const ResetPassword = () => {
  const [searchParams] = useSearchParams()
  const tokenFromUrl = useMemo(() => searchParams.get('token') || '', [searchParams])

  const [token, setToken] = useState(tokenFromUrl)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/api/auth/reset-password', {
        token,
        password,
      })

      setMessage(response.data?.message || 'Mot de passe réinitialisé avec succès')
      setPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.response?.data?.message || 'Réinitialisation impossible')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="loginPage">
      <div className="loginCard">
        <Card title="Réinitialiser le mot de passe">
          <form style={{ display: 'grid', gap: 12 }} onSubmit={handleSubmit}>
            <Input
              label="Token"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              required
            />
            <Input
              label="Nouveau mot de passe"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <Input
              label="Confirmer le mot de passe"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />

            {message ? <p style={{ color: 'var(--primary)', margin: 0 }}>{message}</p> : null}
            {error ? <p style={{ color: 'var(--danger)', margin: 0 }}>{error}</p> : null}

            <Button type="submit" disabled={loading}>{loading ? 'Validation...' : 'Réinitialiser'}</Button>
            <Link to="/login" className="authLink">Retour connexion</Link>
          </form>
        </Card>
      </div>
    </main>
  )
}

export default ResetPassword

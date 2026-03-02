import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button, Card, Input } from '../components/ui'
import '../App.css'

const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const currentUser = await login(email, password)

      if (currentUser?.role === 'ADMIN') {
        navigate('/admin/users', { replace: true })
        return
      }

      if (currentUser?.role === 'VENDEUR') {
        navigate('/vendor/stores', { replace: true })
        return
      }

      navigate('/store/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Connexion impossible')
    }
  }

  return (
    <main className="loginPage">
      <div className="loginCard">
        <Card title="Connexion">
          <form style={{ display: 'grid', gap: 12 }} onSubmit={handleSubmit}>
            <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <Input
              label="Mot de passe"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <Link to="/forgot-password" className="authLink">Mot de passe oublié ?</Link>
            {error ? <p style={{ color: 'var(--danger)', margin: 0 }}>{error}</p> : null}
            <Button type="submit">Se connecter</Button>
          </form>
        </Card>
      </div>
    </main>
  )
}

export default Login

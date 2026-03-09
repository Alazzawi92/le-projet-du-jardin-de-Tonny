import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui'
import styles from './Navbar.module.css'

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth()

  if (!isAuthenticated) {
    return null
  }

  return (
    <header className={styles.bar}>
      <div className={styles.brand}>Le Jardin de Tonnay</div>

      <nav className={styles.links}>
        {user?.role === 'ADMIN' ? (
          <>
            <NavLink to="/admin/users" className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}>
              Utilisateurs
            </NavLink>
            <NavLink to="/admin/stores" className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}>
              Magasins
            </NavLink>
            <NavLink to="/admin/products" className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}>
              Produits
            </NavLink>
          </>
        ) : null}

        {user?.role === 'VENDEUR' ? (
          <>
            <NavLink to="/vendor/stores" className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}>
              Choisir magasin
            </NavLink>
          </>
        ) : null}

        {user?.role === 'MAGASIN' ? (
          <NavLink to="/store/dashboard" className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}>
            Dashboard
          </NavLink>
        ) : null}
      </nav>

      <div className={styles.right}>
        <span className={styles.role}>{user?.role}</span>
        <Button variant="secondary" onClick={logout}>Déconnexion</Button>
      </div>
    </header>
  )
}

export default Navbar

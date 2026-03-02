import styles from './Badge.module.css'

const Badge = ({ children, tone = 'default' }) => {
  return <span className={`${styles.badge} ${styles[tone] || ''}`}>{children}</span>
}

export default Badge

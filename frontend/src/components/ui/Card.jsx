import styles from './Card.module.css'

const Card = ({ title, children, actions }) => {
  return (
    <section className={styles.card}>
      {(title || actions) && (
        <header className={styles.header}>
          {title ? <h3>{title}</h3> : <span />}
          {actions ? <div>{actions}</div> : null}
        </header>
      )}
      <div className={styles.body}>{children}</div>
    </section>
  )
}

export default Card

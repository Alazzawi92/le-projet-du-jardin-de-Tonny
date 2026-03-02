import { useState } from 'react'
import styles from './Input.module.css'

const Input = ({ label, error, type, ...props }) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const isPasswordField = type === 'password'
  const resolvedType = isPasswordField && isPasswordVisible ? 'text' : type

  return (
    <label className={styles.wrapper}>
      {label ? <span className={styles.label}>{label}</span> : null}
      <div className={styles.inputRow}>
        <input className={styles.input} type={resolvedType} {...props} />
        {isPasswordField ? (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setIsPasswordVisible((prev) => !prev)}
          >
            {isPasswordVisible ? 'Masquer' : 'Afficher'}
          </button>
        ) : null}
      </div>
      {error ? <small className={styles.error}>{error}</small> : null}
    </label>
  )
}

export default Input

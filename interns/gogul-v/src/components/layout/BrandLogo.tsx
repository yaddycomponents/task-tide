import styles from './BrandLogo.module.css'

export interface BrandLogoProps {
  name: string
}

export function BrandLogo({ name }: BrandLogoProps) {
  return (
    <div className={styles.root}>
      <span aria-hidden="true" className={styles.mark}>
        T
      </span>
      <span className={styles.name}>{name}</span>
    </div>
  )
}

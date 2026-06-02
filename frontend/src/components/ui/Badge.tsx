interface BadgeProps {
  children: React.ReactNode;
  variante?: 'neutro' | 'primario' | 'secundario' | 'error' | 'aviso' | 'info' | 'warning' | 'success';
  tamaño?: 'sm' | 'md';
  style?: React.CSSProperties;
}
const ESTILOS: Record<string, React.CSSProperties> = {
  neutro:    { background: 'var(--color-surface-highest)',    color: 'var(--color-on-surface-variant)' },
  primario:  { background: 'var(--color-surface-low)',        color: 'var(--color-primary)' },
  secundario:{ background: 'var(--color-secondary-container)',color: 'var(--color-secondary)' },
  error:     { background: 'var(--color-error-container)',    color: 'var(--color-error)' },
  aviso:     { background: '#fef9c3',                         color: '#854d0e' },
  info:      { background: '#dbeafe',                         color: '#1e40af' },
  warning:   { background: '#fef3c7',                         color: '#92400e' },
  success:   { background: '#d1fae5',                         color: '#065f46' },
};
export default function Badge({ children, variante = 'neutro', tamaño = 'md', style }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: tamaño === 'sm' ? '1px 6px' : '2px 8px',
        borderRadius: 6,
        fontSize: tamaño === 'sm' ? 10.5 : 11.5,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        ...ESTILOS[variante],
        ...style,
      }}
    >
      {children}
    </span>
  );
}

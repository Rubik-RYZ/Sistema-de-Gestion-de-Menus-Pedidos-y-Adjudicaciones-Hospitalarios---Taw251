import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon, UserIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useLogin } from '../../hooks/useAuth';

export default function LoginView() {
  const navigate = useNavigate();
  const { mutate:login, isPending } = useLogin();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [recordar, setRecordar] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(
      {  email, password },
      {
        onSuccess: () => navigate('/menu'),
        onError: (error) => {
          console.log(error.message)
        },
      }
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f3fde2 0%, #d4dec4 100%)',
      padding: '24px'
    }}>
      <div style={{
        display: 'flex',
        width: '100%',
        maxWidth: 1000,
        height: 600,
        background: '#ffffff',
        borderRadius: 24,
        boxShadow: 'var(--shadow-botanical)',
        overflow: 'hidden',
        position: 'relative'
      }}>
        
        {/* Panel Izquierdo (Verde con inclinación) */}
        <div style={{
          flex: '0 0 52%',
          background: 'var(--color-primary)',
          color: 'white',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0% 100%)',
          zIndex: 2
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 28, height: 28, color: 'white' }}>
                <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1.042-16.71c-3.14 0-5.83 2.12-6.666 5.093l.004.01c.71 2.502 2.99 4.34 5.688 4.437v-4.004A2.001 2.001 0 0113.985 8v1.39l-3.003-1.425V6.757a6.963 6.963 0 010-1.467z"/>
              </svg>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)', lineHeight: 1.1 }}>ClinicalNaturalist</div>
                <div style={{ fontSize: 10, letterSpacing: '0.05em', opacity: 0.7 }}>HOSPITAL MODELO COREA</div>
              </div>
            </div>
          </div>

          <div>
            <h1 style={{ 
              fontSize: 48, 
              lineHeight: 1.1, 
              fontFamily: 'var(--font-display)', 
              fontWeight: 800, 
              color: 'white',
              marginBottom: 20 
            }}>
              Ciencia y<br />
              <span style={{ color: 'var(--color-secondary-container)' }}>Nutrición</span><br />
              en Armonía.
            </h1>
            <p style={{ fontSize: 16, opacity: 0.9, maxWidth: 300, lineHeight: 1.5 }}>
              Acceda a la plataforma de gestión clínica para la Unidad de Nutrición y Dietoterapia.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 40, borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 20 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', opacity: 0.7, textTransform: 'uppercase' }}>Versión</div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>v2.4.0-Stable</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', opacity: 0.7, textTransform: 'uppercase' }}>Estatus</div>
              <div style={{ fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-secondary-container)' }}></span>
                Sistemas Operativos
              </div>
            </div>
          </div>
        </div>

        {/* Panel Derecho (Blanco - Formulario) */}
        <div style={{
          flex: '1',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          paddingLeft: '48px', // un poco más de padding a la izq para compensar inclinación visual
        }}>
          <div style={{ maxWidth: 380, marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
            <h2 style={{ fontSize: 32, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--color-on-surface)', marginBottom: 8 }}>
              Iniciar Sesión
            </h2>
            <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 14, marginBottom: 40 }}>
              Gestión Hospitalaria: Unidad de Nutrición
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="form-group">
                <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <UserIcon style={{ width: 14 }} />
                  Identificador de Usuario
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ padding: '12px 14px', borderRadius: 8, border: '1px solid var(--color-outline-variant)' }}
                  placeholder="ej. user@gmail.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <LockClosedIcon style={{ width: 14 }} />
                  Contraseña
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    className="input-field" 
                    style={{ padding: '12px 14px', paddingRight: '40px', borderRadius: 8, border: '1px solid var(--color-outline-variant)' }}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button" 
                    className="btn-ghost" 
                    style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 6 }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeSlashIcon style={{ width: 18 }} /> : <EyeIcon style={{ width: 18 }} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-on-surface-variant)', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={recordar} 
                    onChange={e => setRecordar(e.target.checked)} 
                    style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }}
                  />
                  Recordar sesión
                </label>
                <a href="#" style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }}>
                  ¿Olvidó su contraseña?
                </a>
              </div>

              <button 
                type="submit" 
                className="btn-primario" 
                style={{
                  width: '100%', 
                  justifyContent: 'center', 
                  padding: '14px', 
                  fontSize: 15,
                  borderRadius: 10,
                  marginTop: 8
                }}
                disabled={isPending}
              >
                {isPending ? 'Validando...' : 'Acceder al Panel →'}
              </button>
            </form>

            <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid var(--color-surface-high)', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                ¿Problemas con el acceso? <a href="#" style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>Contactar a Soporte TI</a>
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Button floating right bottom "Guía de Uso" */}
      <button 
        className="btn-secundario" 
        style={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24, 
          background: 'white', 
          boxShadow: 'var(--shadow-float)',
          padding: '10px 16px',
          borderRadius: 12
        }}
      >
        <span style={{ 
          display: 'inline-flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          background: 'var(--color-primary)', 
          color: 'white', 
          width: 18, 
          height: 18, 
          borderRadius: '4px',
          fontWeight: 700,
          marginRight: 8,
          fontSize: 11
        }}>?</span>
        Guía de Uso
      </button>
    </div>
  );
}

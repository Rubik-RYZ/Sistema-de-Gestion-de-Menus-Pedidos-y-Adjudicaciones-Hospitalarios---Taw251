import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon, UserIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useLogin } from '../../hooks/useAuth';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginView() {
  const navigate = useNavigate();
  const { mutate: login, isPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = (data: LoginForm) => {
  login(data, {
    onSuccess: () => {
      // Mandamos al usuario a la raíz "/" y dejamos que HomeRedirect evalúe su rol
      navigate("/", { replace: true });
    }
  });
};

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f3fde2 0%, #d4dec4 100%)',
      padding: '24px',
    }}>
      <div style={{
        display: 'flex',
        width: '100%',
        maxWidth: 1000,
        minHeight: 580,
        background: '#ffffff',
        borderRadius: 24,
        boxShadow: '0 12px 48px rgba(22,30,14,0.12)',
        overflow: 'hidden',
      }}>
        {/* Panel izquierdo con inclinación */}
        <div style={{
          flex: '0 0 52%',
          background: 'var(--color-primary)',
          color: 'white',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0% 100%)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 28, color: 'white' }}>
              <path d="M17 8C8 10 5.9 16.17 3.82 19.49L5.71 21l1-1.23A4.49 4.49 0 008 20c4 0 4-2 8-2s4 2 8 2v-2c-4 0-4-2-8-2c-1.42 0-2.5.2-3.44.44C13.31 12.31 15.57 10.22 17 8z"/>
            </svg>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-display)', lineHeight: 1.1 }}>ClinicalNaturalist</div>
              <div style={{ fontSize: 10, letterSpacing: '0.06em', opacity: 0.7 }}>HOSPITAL MODELO COREA</div>
            </div>
          </div>

          <div>
            <h1 style={{ fontSize: 44, lineHeight: 1.1, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'white', marginBottom: 20 }}>
              Ciencia y<br />
              <span style={{ color: '#a2f793' }}>Nutrición</span><br />
              en Armonía.
            </h1>
            <p style={{ fontSize: 15, opacity: 0.9, maxWidth: 280, lineHeight: 1.6 }}>
              Acceda a la plataforma de gestión clínica para la Unidad de Nutrición y Dietoterapia.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 40, borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 20 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', opacity: 0.6, textTransform: 'uppercase' }}>Versión</div>
              <div style={{ fontSize: 13 }}>v1.0.0</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', opacity: 0.6, textTransform: 'uppercase' }}>Estatus</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#a2f793', display: 'inline-block' }} />
                Operativo
              </div>
            </div>
          </div>
        </div>

        {/* Panel derecho — formulario */}
        <div style={{ flex: 1, padding: '48px 52px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ maxWidth: 360, width: '100%' }}>
            <h2 style={{ fontSize: 30, fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: 6 }}>
              Iniciar Sesión
            </h2>
            <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 14, marginBottom: 36 }}>
              Gestión Hospitalaria: Unidad de Nutrición
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <UserIcon style={{ width: 14 }} /> Correo electrónico
                </label>
                <input
                  type="email"
                  className={`input-field${errors.email ? ' input-error' : ''}`}
                  placeholder="ej. m.garcia@hospitalcorea.gob"
                  {...register('email', {
                    required: 'El correo es obligatorio.',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Correo no válido.' },
                  })}
                />
                {errors.email && <span className="input-error-msg">{errors.email.message}</span>}
              </div>

              <div className="form-group">
                <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <LockClosedIcon style={{ width: 14 }} /> Contraseña
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`input-field${errors.password ? ' input-error' : ''}`}
                    style={{ paddingRight: 40 }}
                    placeholder="••••••••••••"
                    {...register('password', { required: 'La contraseña es obligatoria.' })}
                  />
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 5 }}
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeSlashIcon style={{ width: 17 }} /> : <EyeIcon style={{ width: 17 }} />}
                  </button>
                </div>
                {errors.password && <span className="input-error-msg">{errors.password.message}</span>}
              </div>

              <button
                type="submit"
                className="btn-primario"
                style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15 }}
                disabled={isPending}
              >
                {isPending ? 'Validando...' : 'Acceder al Panel →'}
              </button>
            </form>

            <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid var(--color-surface-high)', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                ¿No tienes cuenta?{' '}
                <Link to="/registro" style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>
                  Regístrate aquí
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

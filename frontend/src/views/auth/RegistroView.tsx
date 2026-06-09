import { useForm } from 'react-hook-form';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { EyeIcon, EyeSlashIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { useRegistro } from '../../hooks/useAuth';
import { toast } from 'react-toastify';

interface RegistroForm {
  nombre: string;
  email: string;
  password: string;
  confirmarPassword: string;
}

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MUSc-7';

function getPasswordStrength(password: string): { label: string; color: string; nivel: number } {
  if (!password) return { label: '', color: '', nivel: 0 };
  const tieneMinusculas = /[a-z]/.test(password);
  const tieneMayusculas = /[A-Z]/.test(password);
  const tieneNumeros = /[0-9]/.test(password);
  const tieneEspeciales = /[^a-zA-Z0-9]/.test(password);
  const longitud = password.length >= 8;
  const longExtendida = password.length >= 12;

  const score = [tieneMinusculas, tieneMayusculas, tieneNumeros, tieneEspeciales, longitud, longExtendida].filter(Boolean).length;

  if (score <= 2) return { label: 'Débil', color: 'var(--color-error)', nivel: 1 };
  if (score <= 4) return { label: 'Intermedia', color: '#f59e0b', nivel: 2 };
  return { label: 'Fuerte', color: 'var(--color-primary)', nivel: 3 };
}

export default function RegistroView() {
   const navigate = useNavigate();
  const { mutate: registrar, isPending } = useRegistro();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegistroForm>();

  const passwordValue = watch('password', '');
  const strength = getPasswordStrength(passwordValue);

    const onSubmit = (data: RegistroForm) => {
    if (!captchaToken) {
      toast.error('Por favor completa el CAPTCHA.');
      return;
    }
    registrar({ nombre: data.nombre, email: data.email, password: data.password }, {
      onSuccess: () => {
        navigate('/login');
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
        background: '#ffffff',
        borderRadius: 24,
        boxShadow: '0 12px 48px rgba(22,30,14,0.12)',
        overflow: 'hidden',
      }}>
        {/* Panel izquierdo */}
        <div style={{
          flex: '0 0 44%',
          background: 'var(--color-primary)',
          color: 'white',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          clipPath: 'polygon(0 0, 100% 0, 86% 100%, 0% 100%)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 28, color: 'white' }}>
              <path d="M17 8C8 10 5.9 16.17 3.82 19.49L5.71 21l1-1.23A4.49 4.49 0 008 20c4 0 4-2 8-2s4 2 8 2v-2c-4 0-4-2-8-2c-1.42 0-2.5.2-3.44.44C13.31 12.31 15.57 10.22 17 8z"/>
            </svg>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, fontFamily: 'var(--font-display)' }}>ClinicalNaturalist</div>
              <div style={{ fontSize: 10, letterSpacing: '0.06em', opacity: 0.7 }}>HOSPITAL MODELO COREA</div>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: 38, lineHeight: 1.15, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'white', marginBottom: 16 }}>
              Únete al<br />
              <span style={{ color: '#a2f793' }}>equipo de</span><br />
              nutrición.
            </h2>
            <p style={{ fontSize: 14, opacity: 0.85, maxWidth: 250, lineHeight: 1.6 }}>
              El registro está disponible para nutricionistas del Hospital Modelo Corea. Valida tu correo institucional para continuar.
            </p>
          </div>

          <div style={{ fontSize: 13, opacity: 0.7, borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 20 }}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{ color: '#a2f793', fontWeight: 700, textDecoration: 'none' }}>
              Iniciar sesión
            </Link>
          </div>
        </div>

        {/* Panel derecho — formulario */}
        <div style={{ flex: 1, padding: '48px 52px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 style={{ fontSize: 28, fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: 6 }}>
            Crear cuenta
          </h2>
          <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 13, marginBottom: 28 }}>
            Se registrará como Nutricionista. El administrador puede cambiar tu rol posteriormente.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="input-label">Nombre completo</label>
              <input
                type="text"
                className={`input-field${errors.nombre ? ' input-error' : ''}`}
                placeholder="ej. María García"
                {...register('nombre', {
                  required: 'El nombre es obligatorio.',
                  minLength: { value: 3, message: 'Mínimo 3 caracteres.' },
                })}
              />
              {errors.nombre && <span className="input-error-msg"><ExclamationCircleIcon style={{ width: 14 }} /> {errors.nombre.message}</span>}
            </div>

            <div className="form-group">
              <label className="input-label">Correo electrónico</label>
              <input
                type="email"
                className={`input-field${errors.email ? ' input-error' : ''}`}
                placeholder="ej. m.garcia@hospitalcorea.gob"
                {...register('email', {
                  required: 'El correo es obligatorio.',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Correo no válido.' },
                })}
              />
              {errors.email && <span className="input-error-msg"><ExclamationCircleIcon style={{ width: 14 }} /> {errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="input-label">Contraseña</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field${errors.password ? ' input-error' : ''}`}
                  style={{ paddingRight: 40 }}
                  placeholder="Mínimo 8 caracteres"
                  {...register('password', {
                    required: 'La contraseña es obligatoria.',
                    minLength: { value: 8, message: 'Mínimo 8 caracteres.' },
                  })}
                />
                <button type="button" className="btn-ghost" tabIndex={-1}
                  style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 5 }}
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeSlashIcon style={{ width: 16 }} /> : <EyeIcon style={{ width: 16 }} />}
                </button>
              </div>
              {errors.password && <span className="input-error-msg"><ExclamationCircleIcon style={{ width: 14 }} /> {errors.password.message}</span>}

              {/* Medidor de fortaleza */}
              {passwordValue && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1, 2, 3].map((n) => (
                      <div key={n} style={{
                        flex: 1, height: 4, borderRadius: 4,
                        background: n <= strength.nivel ? strength.color : 'var(--color-surface-high)',
                        transition: 'background 0.2s',
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strength.color, fontWeight: 600, marginTop: 4, display: 'block' }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="input-label">Confirmar contraseña</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  className={`input-field${errors.confirmarPassword ? ' input-error' : ''}`}
                  style={{ paddingRight: 40 }}
                  placeholder="Repite tu contraseña"
                  {...register('confirmarPassword', {
                    required: 'Confirma tu contraseña.',
                    validate: (val) => val === passwordValue || 'Las contraseñas no coinciden.',
                  })}
                />
                <button type="button" className="btn-ghost" tabIndex={-1}
                  style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 5 }}
                  onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <EyeSlashIcon style={{ width: 16 }} /> : <EyeIcon style={{ width: 16 }} />}
                </button>
              </div>
              {errors.confirmarPassword && <span className="input-error-msg"><ExclamationCircleIcon style={{ width: 14 }} /> {errors.confirmarPassword.message}</span>}
            </div>

            {/* reCAPTCHA */}
            <div style={{ marginTop: 4 }}>
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={RECAPTCHA_SITE_KEY}
                onChange={(token) => setCaptchaToken(token)}
                onExpired={() => setCaptchaToken(null)}
              />
            </div>

            <button
              type="submit"
              className="btn-primario"
              style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}
              disabled={isPending}
            >
              {isPending ? 'Registrando...' : 'Crear cuenta →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

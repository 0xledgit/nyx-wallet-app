# Nyx Wallet Authentication Flows

Este documento explica los dos flujos de autenticación diferentes implementados en Nyx Wallet.

## 🏢 1. Login de Empresas (Enterprise Admin Login)

**Ruta:** `/enterprise/login`

**Propósito:** Permite a las empresas que son clientes de Nyx Wallet acceder a su dashboard administrativo para gestionar su configuración de autenticación y usuarios.

### Características:
- **Verificación de dominio:** Las empresas ingresan su dominio y email administrativo
- **Múltiples métodos de autenticación:**
  - TOTP (Google Authenticator, Authy, etc.)
  - Google OAuth (próximamente)
  - WebAuthn/Biométrico (próximamente)
- **Configuración automática:** El sistema detecta qué métodos están habilitados para cada empresa
- **Dashboard empresarial:** Acceso a configuración de clientes, reportes, etc.

### Flujo:
1. Empresa ingresa su dominio (`company.com`) y email administrativo (`admin@company.com`)
2. Sistema verifica que el email tenga permisos administrativos
3. Empresa elige método de autenticación (TOTP, Google OAuth, WebAuthn)
4. Autenticación exitosa → Acceso al dashboard administrativo

### Endpoints utilizados:
- `POST /api/admin-auth/verify-domain` - Verificar acceso administrativo
- `POST /api/admin-auth/totp/setup` - Configurar TOTP para admin
- `POST /api/admin-auth/totp/login` - Login con TOTP para admin

## 👤 2. Login de Clientes Finales (Client Login)

**Ruta:** `/client/login`

**Propósito:** Permite a los usuarios finales autenticarse usando los servicios de autenticación de Nyx Wallet configurados por su empresa.

### Características:
- **Detección automática del cliente:** Basado en dominio, API key o cliente ID
- **Métodos de autenticación configurados por la empresa:**
  - OTP por email
  - TOTP (si está habilitado por la empresa)
  - Google OAuth (si está habilitado por la empresa)
  - WebAuthn/Biométrico (si está habilitado por la empresa)
- **Integración con aplicaciones:** Callback URLs personalizadas

### Flujo:
1. Usuario accede desde aplicación de la empresa: `/client/login?apiKey=xxx&callback=https://app.company.com/dashboard`
2. Sistema detecta configuración del cliente basado en API key
3. Usuario ve métodos de autenticación habilitados por su empresa
4. Usuario se autentica → Redirección a aplicación de la empresa

### Endpoints utilizados:
- `GET /api/clients/by-api-key/:apiKey` - Obtener configuración del cliente
- `POST /api/auth/send-otp` - Enviar OTP (con API key)
- `POST /api/auth/login` - Login con OTP (con API key)
- `POST /api/auth/totp-login` - Login con TOTP (con API key)
- `POST /api/webauthn/client/login` - Login con WebAuthn (con API key)

## 🔧 Configuración para Desarrolladores

### Para integrar login de clientes finales:

```html
<!-- Opción 1: Con API Key -->
<a href="https://nyx-wallet.com/client/login?apiKey=nyx_abc123&callback=https://myapp.com/dashboard">
  Login with Nyx Wallet
</a>

<!-- Opción 2: Con Client ID -->
<a href="https://nyx-wallet.com/client/login?clientId=uuid-1234&callback=https://myapp.com/dashboard">
  Login with Nyx Wallet
</a>
```

### Para empresas que administran Nyx Wallet:

```html
<a href="https://nyx-wallet.com/enterprise/login">
  Manage Your Nyx Wallet Configuration
</a>
```

## 🔐 Diferencias Clave

| Aspecto | Enterprise Admin Login | Client Login |
|---------|----------------------|--------------|
| **Usuario** | Administradores de empresas | Usuarios finales |
| **Propósito** | Gestionar configuración | Autenticarse en apps |
| **Verificación** | Dominio + Email admin | API Key del cliente |
| **Destino** | Dashboard administrativo | App de la empresa |
| **Endpoints** | `/admin-auth/*` | `/auth/*` con API key |

## 🚀 Próximas Mejoras

1. **Google OAuth para admin login** - Permitir a empresas usar Google para acceso administrativo
2. **WebAuthn para admin login** - Autenticación biométrica para administradores
3. **Dashboard empresarial** - Interface completa para gestión de usuarios y configuración
4. **Analytics** - Reportes de uso de autenticación
5. **SSO avanzado** - Integración con SAML y otros proveedores
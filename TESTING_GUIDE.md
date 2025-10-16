# Guía de Pruebas - Nyx Wallet Authentication

## 🧪 Cómo probar el nuevo sistema de autenticación

### Prerrequisitos

1. **Backend corriendo:** `nyx-wallet-api-v2` en puerto 3001
2. **Frontend corriendo:** `nyx-wallet-app` en puerto 3000
3. **Base de datos configurada** con las migraciones aplicadas

### 📝 Paso 1: Crear un cliente de prueba

Primero necesitas crear un cliente (empresa) para probar:

```bash
curl -X POST http://localhost:3001/api/clients \
  -H "Content-Type: application/json" \
  -d '{
    "client_email": "admin@testcompany.com",
    "password": true,
    "google": true,
    "totp": true,
    "webauthn": true,
    "frontend_url": "http://localhost:3000"
  }'
```

Esto debería devolver algo como:
```json
{
  "id": "uuid-1234",
  "client_email": "admin@testcompany.com",
  "api_key": "nyx_abc123def456...",
  "totp_enabled": true,
  "google_enabled": true,
  "webauthn_enabled": true,
  "frontend_url": "http://localhost:3000"
}
```

**⚠️ Guarda el `api_key` para las pruebas de cliente!**

### 🏢 Paso 2: Probar Login Empresarial (Admin)

1. **Abrir:** http://localhost:3000/enterprise/login

2. **Completar el formulario:**
   - **Domain:** `testcompany.com`
   - **Admin Email:** `admin@testcompany.com`

3. **Hacer clic en "Continue"**

4. **Debería aparecer la selección de métodos:**
   - ✅ Authenticator App (TOTP)
   - ❌ Google OAuth (no implementado aún)
   - ❌ Biometric (no implementado aún)

5. **Seleccionar TOTP:** Debería mostrar QR code para configurar

6. **Configurar TOTP:**
   - Abrir Google Authenticator o Authy
   - Escanear el QR code
   - Ingresar el código de 6 dígitos
   - Hacer clic en "Verify & Sign In"

### 👤 Paso 3: Probar Login de Clientes

1. **Abrir:** http://localhost:3000/client/login?apiKey=nyx_abc123def456

   (Usar el API key obtenido en el Paso 1)

2. **Debería mostrar:**
   - Información de la empresa detectada
   - Métodos de autenticación disponibles:
     - ✅ Email OTP
     - ✅ Authenticator App (TOTP) - si está configurado
     - ✅ Google OAuth - si está habilitado
     - ✅ Biometric - si está habilitado

3. **Probar OTP por Email:**
   - Ingresar email: `user@testcompany.com`
   - Seleccionar "Email OTP"
   - Revisar logs del backend para el código OTP
   - Ingresar el código

### 🔍 Verificación de Logs

Revisa los logs del backend para ver el flujo:

```bash
# En el directorio nyx-wallet-api-v2
npm run start:dev

# Buscar logs como:
# [AdminAuthController] Admin domain verification for testcompany.com by admin@testcompany.com
# [TotpService] Setting up TOTP for user: admin@testcompany.com
# [AuthController] Login attempt for user user@testcompany.com from client admin@testcompany.com
```

### 🐛 Posibles Problemas y Soluciones

#### ❌ "Domain verification failed"
**Causa:** No hay cliente registrado con ese dominio/email
**Solución:** Verificar que el cliente fue creado correctamente en el Paso 1

#### ❌ "TOTP setup not found"
**Causa:** El proceso de setup TOTP no se completó
**Solución:** Volver a configurar TOTP desde el inicio

#### ❌ "API key is required"
**Causa:** No se proporcionó API key en la URL de cliente
**Solución:** Asegurar que la URL incluye `?apiKey=nyx_...`

#### ❌ "No authentication methods are configured"
**Causa:** El cliente no tiene métodos habilitados
**Solución:** Verificar que `totp`, `google`, `webauthn` están en `true`

### 📊 Estados Esperados

#### Después del login empresarial exitoso:
- ✅ Token JWT almacenado en localStorage
- ✅ Redirección a `/admin/dashboard`
- ✅ Información del cliente en localStorage como `admin_client`

#### Después del login de cliente exitoso:
- ✅ Token JWT almacenado en localStorage
- ✅ Redirección a la URL de callback o `/dashboard`

### 🔄 Flujo Completo de Prueba

```mermaid
graph TD
    A[Crear Cliente] --> B[Login Admin]
    B --> C[Configurar TOTP]
    C --> D[Login Cliente con API Key]
    D --> E[Probar diferentes métodos]
    E --> F[Verificar tokens y redirecciones]
```

### 📋 Checklist de Pruebas

- [ ] Cliente creado correctamente
- [ ] Login empresarial funciona
- [ ] TOTP setup funciona
- [ ] TOTP login funciona
- [ ] Login cliente con API key funciona
- [ ] OTP por email funciona
- [ ] Redirecciones funcionan correctamente
- [ ] Tokens se almacenan correctamente
- [ ] Logs muestran el flujo correcto

### 🚀 Próximos Pasos

Una vez que las pruebas básicas funcionen:

1. **Implementar Google OAuth para admin**
2. **Implementar WebAuthn para admin**
3. **Crear dashboard empresarial**
4. **Agregar más validaciones de seguridad**
5. **Implementar logout**
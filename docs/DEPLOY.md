# Despliegue en el VPS

Destino: Ubuntu 24.04, Docker + Compose, Nginx y Certbot ya instalados, directorio `/opt/portafolio-es`, app en `127.0.0.1:3020`, dominio `https://ernestosilva.premiseperu.com`. Nada de esto toca los servicios existentes: se añade un contenedor, un archivo de Nginx y un certificado.

Antes de empezar: el registro DNS `A` de `ernestosilva.premiseperu.com` debe apuntar a `179.198.122.109`.

## 1. Primer despliegue

```bash
sudo mkdir -p /opt/portafolio-es && sudo chown dev:dev /opt/portafolio-es
git clone https://github.com/SAVAGE-dot/portafolio-es.git /opt/portafolio-es
cd /opt/portafolio-es
cp .env.example .env && chmod 600 .env   # editar con los valores reales
```

En `.env`: `NEXT_PUBLIC_SITE_URL=https://ernestosilva.premiseperu.com` (obligatorio; sin él `docker compose` y el `Dockerfile` se detienen), y `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (solo en ejecución, nunca dentro de la imagen). `.env` no se versiona.

```bash
docker compose up -d --build
docker compose ps                              # web (healthy)
curl -fsS http://127.0.0.1:3020/robots.txt
```

La compilación necesita unos 2 GB de RAM puntuales y el servidor no tiene swap: hazla con poca carga y vigila con `docker stats`.

## 2. Nginx y HTTPS

```bash
sudo mkdir -p /var/www/certbot
# Solo el bloque HTTP para poder pedir el certificado:
sudo sh -c "sed '/^# --- HTTPS/,\$d' deploy/nginx/ernestosilva.premiseperu.com.conf > /etc/nginx/sites-available/ernestosilva.premiseperu.com.conf"
sudo ln -s /etc/nginx/sites-available/ernestosilva.premiseperu.com.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot certonly --webroot -w /var/www/certbot -d ernestosilva.premiseperu.com
# Ahora la plantilla completa (HTTP + HTTPS):
sudo cp deploy/nginx/ernestosilva.premiseperu.com.conf /etc/nginx/sites-available/
sudo nginx -t && sudo systemctl reload nginx
```

Si `nginx -t` falla porque faltan `/etc/letsencrypt/options-ssl-nginx.conf` o `ssl-dhparams.pem`, existen cuando Certbot se usó antes con el plugin de Nginx; en ese caso ejecuta una vez `sudo certbot --nginx -d ernestosilva.premiseperu.com --dry-run` o copia esos dos archivos desde el repositorio de Certbot. Nunca edites los sitios existentes. La renovación automática del certificado ya la hace el temporizador de Certbot.

Las cabeceras de proxy se sobrescriben (`X-Real-IP`, `X-Forwarded-For`, `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`): el límite de tasa del formulario confía en `X-Real-IP` y las Server Actions comparan `Origin` con `Host`. Los logs van a `/var/log/nginx/portafolio-es.*.log`, que ya rota con `/etc/logrotate.d/nginx` (comprueba que cubre `*.log`).

## 3. Comprobación posterior

```bash
curl -sI https://ernestosilva.premiseperu.com/es | grep -iE "^(HTTP|strict|content-security|x-frame|x-content)"
```

Abre `/es`, `/en/contact` y una experiencia con 3D y revisa la consola del navegador: con la CSP en `Report-Only` no debe haber avisos `[Report Only]`. Envía un mensaje de prueba por el formulario.

## 4. Imponer la CSP

Se despliega en `Report-Only`. Validada en local sobre las 78 rutas del sitemap (0 avisos tras permitir `wasm-unsafe-eval` y `blob:`/`data:` en `connect-src` para el cargador glTF). Cuando la consola de producción siga limpia, pon `CSP_MODE=enforce` en `.env` y ejecuta `docker compose up -d --build` (la CSP se fija al compilar). Para volver atrás, quita la línea y repite.

## 5. Actualizar

```bash
cd /opt/portafolio-es
git pull --ff-only
docker tag portafolio-es:latest portafolio-es:previous   # punto de retorno
docker compose up -d --build                             # si la compilación falla, sigue sirviendo la versión anterior
docker image prune -f
```

## 6. Rollback

```bash
cd /opt/portafolio-es
docker tag portafolio-es:previous portafolio-es:latest
docker compose up -d --no-build
```

Si además hay que volver al código: `git checkout <commit>` antes de la siguiente compilación.

## Recursos y logs

- Contenedor limitado a 768 MB, 1 CPU y 256 procesos (el host tiene 2 vCPU, 8 GB y no tiene swap); Node con `--max-old-space-size=384`.
- Logs de Docker en `json-file`, rotación 3 × 10 MB: `docker compose logs -f --tail=100`.
- Usuario sin privilegios (`node`), `cap_drop: ALL`, `no-new-privileges`, healthcheck sobre `/robots.txt` y reinicio `unless-stopped`.
- Límite de tasa del formulario en memoria: funciona con este único contenedor y se reinicia con él.

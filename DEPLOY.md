# Despliegue de la landing MYAMET (Docker + Caddy)

Guía para seguir **por primera vez**, de principio a fin. Todo se ejecuta con Docker: Caddy sirve la landing y obtiene solo el certificado HTTPS.

**Cómo está armado el proyecto**

| Archivo | Para qué sirve |
|---|---|
| `Dockerfile` | Compila Angular y deja solo los archivos estáticos dentro de Caddy |
| `Caddyfile` | Configuración de **producción** (dominio, HTTPS, caché, seguridad) |
| `Caddyfile.local` | Igual, pero en `http://localhost:4200` (solo para probar en su PC) |
| `docker-compose.yml` | Servicio de **producción** |
| `docker-compose.override.yml` | Ajustes **solo locales** (Compose lo aplica solo en su PC) |
| `.env` | Define `DOMAIN` (no se sube a Git) |
| `scripts/deploy.sh` | Actualiza el sitio en el VPS con un solo comando |

> **Regla de oro:** en el VPS use siempre `-f docker-compose.yml` (o el truco de `COMPOSE_FILE` del paso 5) para que **no** se cargue el archivo `override`, que es solo local.

---

## 0. Probar en su PC (Windows)

1. Instale **Docker Desktop** (requiere WSL 2; en Windows 11: `wsl --install` como administrador y reiniciar) y ábralo hasta que diga *Engine running*.
2. En la carpeta del proyecto, con un `.env` que tenga `DOMAIN=localhost`:
   ```powershell
   docker compose up -d --build
   docker compose ps
   ```
3. Abra <http://localhost:4200>. Debe cargar la landing, los logos y las fuentes, el menú debe desplazarse a cada sección, y el formulario de cotización debe abrir WhatsApp con el mensaje armado.
4. Revise las cabeceras:
   ```powershell
   curl.exe -I http://localhost:4200
   curl.exe -I http://localhost:4200/index.html
   ```
5. Para detener: `docker compose down` (no borra datos de certificados).

### Ejecutar `deploy.sh` en Windows
`deploy.sh` está pensado para el **VPS**. Si quiere probarlo en su PC, use **Git Bash** (viene con Git para Windows) o **WSL**:
```bash
bash scripts/deploy.sh
```
En su PC hará `git pull` y levantará con `docker-compose.yml` (modo producción, sin override), por lo que intentará usar el dominio de `.env` y los puertos 80/443. Para pruebas locales use mejor `docker compose up -d --build`.

---

## 1. Requisitos del VPS

- **Ubuntu 24.04 LTS** (instalación limpia).
- **1 vCPU y 1–2 GB de RAM** son suficientes. Si el build de Angular se queda sin memoria con 1 GB, agregue swap:
  ```bash
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  ```
- IP pública fija y acceso `root` (o el usuario inicial) por SSH.
- El proveedor del VPS **no debe bloquear** los puertos 80 y 443 (revise su firewall/“security group”).

---

## 2. Primer acceso y endurecimiento

### 2.1 Crear una llave SSH en su PC (si no tiene una)
En PowerShell o Git Bash:
```bash
ssh-keygen -t ed25519 -C "myamet-vps"
```
Acepte la ruta por defecto. La llave pública queda en `C:\Users\<usuario>\.ssh\id_ed25519.pub`.

### 2.2 Conectarse y actualizar
```bash
ssh root@IP_DEL_VPS
apt update && apt upgrade -y
```

### 2.3 Crear un usuario no root con sudo
```bash
adduser deploy                 # defina una contraseña (la pedirá sudo)
usermod -aG sudo deploy
```

### 2.4 Copiar su llave SSH al usuario nuevo
Desde su PC (PowerShell):
```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@IP_DEL_VPS "mkdir -p /home/deploy/.ssh && cat >> /home/deploy/.ssh/authorized_keys && chown -R deploy:deploy /home/deploy/.ssh && chmod 700 /home/deploy/.ssh && chmod 600 /home/deploy/.ssh/authorized_keys"
```
**Pruebe** en otra ventana, sin cerrar la de root:
```bash
ssh deploy@IP_DEL_VPS
sudo whoami      # debe responder: root
```

### 2.5 Deshabilitar root y las contraseñas por SSH
Hágalo **solo después** de comprobar que entra con `deploy` y su llave.
```bash
sudo tee /etc/ssh/sshd_config.d/00-hardening.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF
sudo sshd -t && sudo systemctl restart ssh
```
> El prefijo `00-` hace que esta configuración tenga prioridad sobre otros archivos de `sshd_config.d` (por ejemplo `50-cloud-init.conf`). **No cierre** la sesión actual hasta probar que una conexión nueva `ssh deploy@IP` funciona.

### 2.6 Firewall (UFW)
```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp        # HTTP/3
sudo ufw enable
sudo ufw status verbose
```
> Docker publica sus puertos saltándose UFW. Como este proyecto solo publica 80 y 443, no hay problema, pero **no publique otros puertos** (bases de datos, etc.) sin pensarlo.

### 2.7 fail2ban (bloquea intentos de fuerza bruta por SSH)
```bash
sudo apt install -y fail2ban
sudo tee /etc/fail2ban/jail.d/sshd.local <<'EOF'
[sshd]
enabled = true
maxretry = 5
bantime = 1h
EOF
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd
```

### 2.8 Actualizaciones de seguridad automáticas
```bash
sudo apt install -y unattended-upgrades
sudo tee /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
sudo systemctl status unattended-upgrades --no-pager | head -5
```

---

## 3. Instalar Docker Engine y Compose (método oficial)

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Usar docker sin sudo (cierre sesión y vuelva a entrar para que aplique)
sudo usermod -aG docker $USER
```
Verifique (en una sesión nueva):
```bash
docker --version
docker compose version
docker run --rm hello-world
```

---

## 4. DNS: apuntar el dominio al VPS

Necesita **dos registros A** hacia la IP pública del VPS:

| Tipo | Nombre | Valor |
|---|---|---|
| A | `@` (myamet.cl) | IP del VPS |
| A | `www` | IP del VPS |

### Si el DNS se administra en Cloudflare
1. Agregue el dominio en Cloudflare (plan gratuito) y copie los dos *nameservers* que le indique.
2. En **NIC Chile** (<https://www.nic.cl>, su cuenta → el dominio → servidores de nombre) reemplace los *nameservers* por los de Cloudflare. La propagación puede tardar de minutos a unas horas.
3. En Cloudflare → **DNS → Records** cree los dos registros A de la tabla.
4. **Muy importante:** deje el estado en **“DNS only” (nube gris)**, no “Proxied”. Con la nube naranja Cloudflare intercepta el tráfico y Caddy no podrá validar el dominio para emitir el certificado. Una vez que el sitio cargue con HTTPS puede activar el proxy, pero entonces ponga SSL/TLS en **Full (strict)**.

### Si el DNS se administra directamente en NIC Chile
NIC Chile es el registro de dominios `.cl`. Si el panel de su cuenta le permite editar la zona DNS, cree allí los dos registros A. **Si solo permite cambiar “servidores de nombre”**, use un servicio DNS (Cloudflare, o el panel DNS de su proveedor de VPS) y delegue a él como en el punto anterior. (La interfaz de NIC Chile puede cambiar: si no encuentra la opción, consulte su ayuda o soporte.)

### Verificar la propagación
Desde su PC (Windows):
```powershell
nslookup myamet.cl 8.8.8.8
nslookup www.myamet.cl 8.8.8.8
```
O en Linux/Mac/WSL: `dig +short myamet.cl A` y `dig +short www.myamet.cl A`.
Ambas respuestas deben ser **la IP de su VPS**. No continúe hasta que lo sean.

---

## 5. Subir el código y levantar el sitio

### 5.1 Subir el proyecto a GitHub (desde su PC, una sola vez)
Cree un repositorio **privado** vacío en GitHub (sin README) y luego:
```bash
git remote add origin git@github.com:felipetoledo1326/MYAMET.git
git branch -M main
git push -u origin main
```
(Con GitHub CLI: `gh repo create myamet-landing --private --source=. --remote=origin` y luego `git push -u origin main`.)

### 5.2 Permitir que el VPS lea el repositorio privado
En el VPS, como `deploy`:
```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_myamet -C "vps-myamet" -N ""
cat ~/.ssh/github_myamet.pub
```
En GitHub → su repositorio → **Settings → Deploy keys → Add deploy key**: pegue esa llave pública (dejando *Allow write access* **desmarcado**).
Luego:
```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/github_myamet
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
```

### 5.3 Clonar, configurar y levantar
```bash
git clone git@github.com:felipetoledo1326/MYAMET.git ~/myamet
cd ~/myamet
cp .env.example .env
nano .env        # deje: DOMAIN=myamet.cl
```
Agregue al `.env` **de producción** esta línea, para que ningún comando cargue por error el archivo de override local:
```
COMPOSE_FILE=docker-compose.yml
```
Levante **solo con el compose de producción**:
```bash
docker compose -f docker-compose.yml up -d --build
docker compose -f docker-compose.yml ps
docker compose -f docker-compose.yml logs -f web
```
En los logs debe aparecer algo como *certificate obtained successfully*. Salga con `Ctrl+C`.

### 5.4 Verificar
```bash
curl -I https://myamet.cl
curl -I http://myamet.cl        # debe redirigir a https
curl -I https://www.myamet.cl   # debe redirigir a https://myamet.cl
```
Abra <https://myamet.cl> en el navegador: candado cerrado y certificado válido.

---

## 6. Operación diaria

**Actualizar el sitio** (después de hacer `git push` desde su PC):
```bash
cd ~/myamet
chmod +x scripts/deploy.sh      # solo la primera vez
./scripts/deploy.sh
```

**Ver logs**
```bash
docker compose -f docker-compose.yml logs -f --tail=100 web
```

**Reiniciar**
```bash
docker compose -f docker-compose.yml restart web
```

**Volver a una versión anterior**
```bash
cd ~/myamet
git log --oneline                       # elija el commit bueno
git checkout <COMMIT>
docker compose -f docker-compose.yml up -d --build
```
(No use `deploy.sh` en este caso: su `git pull` falla con el repositorio en una versión antigua.) Para volver a la última versión: `git checkout main && ./scripts/deploy.sh`.
Para dejar el retroceso de forma permanente use, desde su PC, `git revert <COMMIT_MALO>` y `git push`.

**Espacio en disco** (de vez en cuando): `docker system df`.

---

## 7. Mover todo a otro servidor o PC

1. En el servidor nuevo repita los pasos **2 y 3** (endurecimiento y Docker).
2. Clone el repositorio y cree el `.env` (paso 5). El `.env` no está en Git: cópielo o vuelva a crearlo.
3. **Certificados (opcional).** Caddy los emite de nuevo solos. Si prefiere conservarlos, en el servidor antiguo:
   ```bash
   docker run --rm -v myamet_caddy_data:/data -v "$PWD":/backup alpine tar czf /backup/caddy_data.tgz -C /data .
   ```
   copie `caddy_data.tgz` al nuevo servidor, cree el volumen y restaure **antes** del primer `up`:
   ```bash
   docker volume create myamet_caddy_data
   docker run --rm -v myamet_caddy_data:/data -v "$PWD":/backup alpine tar xzf /backup/caddy_data.tgz -C /data
   ```
   (Let's Encrypt limita las reemisiones repetidas del mismo dominio; si solo mueve una vez no suele ser problema.)
4. Cambie los registros **A** del DNS a la IP nueva. Para cortes mínimos baje el TTL a 300 s unas horas antes.
5. Levante con `docker compose -f docker-compose.yml up -d --build` y verifique con `curl -I https://myamet.cl`.

Para trabajar en **otro PC**: instale Git y Docker Desktop, clone el repositorio, cree `.env` con `DOMAIN=localhost` y ejecute `docker compose up -d --build`.

### Agregar otro sitio en el futuro
`docker-compose.yml` ya crea la red `myamet_proxy`. Un nuevo servicio se une a ella (`networks: { proxy: { external: true, name: myamet_proxy } }`) y se publica agregando un bloque al `Caddyfile` (hay un ejemplo comentado con `reverse_proxy`). Luego `docker compose -f docker-compose.yml restart web`. No hace falta tocar nada más.

---

## 8. Solución de problemas

### El certificado no se emite
- **DNS:** `nslookup myamet.cl 8.8.8.8` debe dar la IP del VPS. Si no, espere la propagación o corrija los registros.
- **Cloudflare:** el registro debe estar en **DNS only** (nube gris).
- **Puertos:** deben estar abiertos 80 y 443 en UFW (`sudo ufw status`) **y** en el firewall del proveedor del VPS. Desde su PC: `curl -I http://IP_DEL_VPS`.
- **Logs:** `docker compose -f docker-compose.yml logs web | grep -i -E "error|acme|tls"`.
- **Límites de Let's Encrypt:** si probó muchas veces seguidas, espere un tiempo antes de reintentar. No borre el volumen `caddy_data` en cada prueba.
- Tras corregir: `docker compose -f docker-compose.yml restart web`.

### Puerto 80 o 443 ocupado
Error típico: *“bind: address already in use”*. Vea quién lo usa:
```bash
sudo ss -tulpn | grep -E ':80 |:443 '
```
Si es `nginx` o `apache2` (vienen en algunas imágenes de VPS) y no los necesita:
```bash
sudo systemctl disable --now nginx apache2
```
Luego `docker compose -f docker-compose.yml up -d`.

### Subí cambios y no se ven
1. Confirme que el VPS tiene el código nuevo: `cd ~/myamet && git log -1 --oneline`, y que `./scripts/deploy.sh` terminó sin errores.
2. `index.html` **no se cachea**, y los archivos con hash cambian de nombre, así que normalmente se ve al instante. Los logos e imágenes de `public/` (sin hash) se cachean **1 día**: si cambió una con el mismo nombre, fuerce recarga con `Ctrl+F5` o pruebe en una ventana de incógnito.
3. Si usa Cloudflare con proxy activado, purgue su caché (*Caching → Purge Everything*).
4. Compruebe lo que se sirve: `curl -I https://myamet.cl/img/myamet-blanco.png`.

### La landing se ve sin estilos o sin fuentes
Casi siempre es la Content-Security-Policy del `Caddyfile`. Abra la consola del navegador (F12 → Console): los bloqueos aparecen como *“Refused to load…”*. Agregue el origen faltante a la directiva correspondiente (`style-src`, `font-src`, `img-src`…), reconstruya y recargue.

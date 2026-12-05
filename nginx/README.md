# Configuración de Nginx (Gateway de EntradasYa v1)

## Propósito
Nginx actúa como la única puerta de entrada en el puerto `80`. Sirve la aplicación web (`web`) y redirige las peticiones a `auth`, `events`, `orders`, `tickets` y `checkin`. Cumpliendo con la sección 7 del documento de requerimientos, **`payments` y `notifications` NO están expuestos en Nginx**.

## Instalación en Servidor Ubuntu
```bash
sudo apt update && sudo apt install -y nginx
sudo cp nginx.conf /etc/nginx/nginx.conf
sudo nginx -t
sudo systemctl restart nginx
```

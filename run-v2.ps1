# Levanta, prueba o detiene EntradasYa con las imágenes OPTIMIZADAS (:2.0).
# Convive con la versión 1: usa su propia red, sus propios nombres (v2-*) y el puerto 3100.
#
#   .\run-v2.ps1 up            -> crea la red y levanta los 8 contenedores v2
#   .\run-v2.ps1 up -Mailpit   -> además levanta Mailpit para ver los correos (http://localhost:8025)
#   .\run-v2.ps1 test          -> prueba de humo: salud + compra completa + PDF + check-in
#   .\run-v2.ps1 status        -> estado (healthy/unhealthy) de cada contenedor
#   .\run-v2.ps1 down          -> detiene y elimina los contenedores v2 (conserva el volumen de PDFs)

param(
  [ValidateSet('up', 'test', 'status', 'down')][string]$Action = 'up',
  [switch]$Mailpit,
  [string]$JwtSecret = 'cambiar_este_secreto_v2'
)

$Net     = 'entradasya-v2-net'
$Tag     = '2.0'
$WebPort = 3100
$Base    = "http://localhost:$WebPort"

# nombre del servicio => variables de entorno (las URLs usan el nombre del servicio como host)
$Services = [ordered]@{
  payments      = @()
  notifications = @('SMTP_HOST=mailpit', 'SMTP_PORT=1025')
  tickets       = @()
  events        = @("JWT_SECRET=$JwtSecret")
  auth          = @("JWT_SECRET=$JwtSecret", 'NOTIFICATIONS_URL=http://notifications:3006')
  orders        = @("JWT_SECRET=$JwtSecret", 'EVENTS_URL=http://events:3002', 'PAYMENTS_URL=http://payments:3004',
                    'TICKETS_URL=http://tickets:3005', 'NOTIFICATIONS_URL=http://notifications:3006')
  checkin       = @('TICKETS_URL=http://tickets:3005')
  web           = @('AUTH_URL=http://auth:3001', 'EVENTS_URL=http://events:3002', 'ORDERS_URL=http://orders:3003',
                    'TICKETS_URL=http://tickets:3005', 'CHECKIN_URL=http://checkin:3007')
}

function Write-Step($msg) { Write-Host "==> $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "  [OK]    $msg" -ForegroundColor Green }
function Write-Fail($msg) { Write-Host "  [FALLA] $msg" -ForegroundColor Red; $script:Failures++ }

function Start-V2 {
  Write-Step "Red $Net"
  docker network inspect $Net *> $null
  if (-not $?) { docker network create $Net | Out-Null }

  if ($Mailpit) {
    Write-Step 'Mailpit (correo de pruebas)'
    docker rm -f v2-mailpit *> $null
    docker run -d --name v2-mailpit --network $Net --network-alias mailpit -p 8025:8025 axllent/mailpit | Out-Null
  }

  foreach ($name in $Services.Keys) {
    Write-Step "v2-$name  (entradasya/${name}:$Tag)"
    docker rm -f "v2-$name" *> $null
    $dockerArgs = @('run', '-d', '--name', "v2-$name", '--network', $Net, '--network-alias', $name, '--restart', 'unless-stopped')
    foreach ($e in $Services[$name]) { $dockerArgs += @('-e', $e) }
    if ($name -eq 'tickets') { $dockerArgs += @('-v', 'entradasya-v2-pdfs:/app/pdfs') }
    if ($name -eq 'web')     { $dockerArgs += @('-p', "${WebPort}:3000") }   # el único servicio publicado
    $dockerArgs += "entradasya/${name}:$Tag"
    docker @dockerArgs | Out-Null
    if (-not $?) { throw "No se pudo iniciar v2-$name" }
  }

  Write-Host "`nListo. Abre $Base en el navegador." -ForegroundColor Green
  if ($Mailpit) { Write-Host "Correos en http://localhost:8025" -ForegroundColor Green }
  Write-Host "Espera unos segundos y ejecuta:  .\run-v2.ps1 test"
}

function Show-Status {
  docker ps -a --filter 'name=v2-' --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
}

function Invoke-Api($method, $path, $body, $token) {
  $headers = @{}
  if ($token) { $headers['Authorization'] = "Bearer $token" }
  $params = @{ Method = $method; Uri = "$Base$path"; Headers = $headers; ContentType = 'application/json; charset=utf-8' }
  if ($body) { $params['Body'] = [Text.Encoding]::UTF8.GetBytes(($body | ConvertTo-Json -Compress)) }
  try   { return @{ Status = 200; Data = (Invoke-RestMethod @params) } }
  catch {
    $code = 0
    if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }
    return @{ Status = $code; Error = $_.ErrorDetails.Message }
  }
}

function Test-V2 {
  $script:Failures = 0

  Write-Step '1. Salud de los contenedores (HEALTHCHECK)'
  foreach ($name in $Services.Keys) {
    $health = docker inspect -f '{{.State.Health.Status}}' "v2-$name" 2>$null
    if ($health -eq 'healthy') { Write-Ok "v2-$name healthy" } else { Write-Fail "v2-$name -> '$health'" }
  }

  Write-Step '2. Interfaz web'
  try { $r = Invoke-WebRequest "$Base/" -UseBasicParsing; Write-Ok "GET / -> $($r.StatusCode)" } catch { Write-Fail "GET / -> $($_.Exception.Message)" }

  Write-Step '3. Cartelera (web -> events)'
  $ev = Invoke-API GET '/api/events/events'
  $evt  = $ev.Data.events | Where-Object { $_.status -eq 'publicado' } | Select-Object -First 1
  $sector = $evt.sectors | Where-Object { $_.available -ge 2 } | Select-Object -First 1
  if ($evt -and $sector) { Write-Ok "$($ev.Data.events.Count) eventos; se usará '$($evt.title)' / '$($sector.name)'" }
  else { Write-Fail 'No hay eventos/sectores disponibles'; return }

  Write-Step '4. Registro de usuario (web -> auth)'
  $email = "prueba$(Get-Random)@entradasya.test"
  $reg = Invoke-API POST '/api/auth/register' @{ name = 'Prueba v2'; email = $email; password = 'clave123' }
  if ($reg.Data.token) { Write-Ok "Usuario $email creado, token JWT recibido" } else { Write-Fail "Registro: $($reg.Error)"; return }
  $token = $reg.Data.token

  Write-Step '5. Compra de 2 entradas (orders -> events -> payments -> tickets -> notifications)'
  $buy = Invoke-API POST '/api/orders/orders' @{ eventId = $evt.id; sectorId = $sector.id; quantity = 2; cardNumber = '4532111122223333' } $token
  $order = $buy.Data.order
  if ($order.status -eq 'pagada' -and $order.tickets.Count -eq 2) { Write-Ok "Orden $($order.id) pagada, total $($order.totalAmount), 2 entradas" }
  else { Write-Fail "Compra: $($buy.Error)"; return }
  $code = $order.tickets[0].code

  Write-Step '6. Descarga del PDF (tickets + volumen)'
  try {
    $pdf = Invoke-WebRequest "$Base/api/tickets/download/$code" -UseBasicParsing
    if ($pdf.Headers['Content-Type'] -like 'application/pdf*') { Write-Ok "PDF de $code ($($pdf.RawContentLength) bytes)" } else { Write-Fail "Tipo inesperado: $($pdf.Headers['Content-Type'])" }
  } catch { Write-Fail "PDF -> $($_.Exception.Message)" }

  Write-Step '7. Check-in en puerta (checkin -> tickets)'
  $scan1 = Invoke-API POST '/api/checkin/scan' @{ code = $code; eventId = $evt.id }
  if ($scan1.Data.allowed) { Write-Ok "Primer escaneo: $($scan1.Data.message)" } else { Write-Fail "Primer escaneo: $($scan1.Error)" }
  $scan2 = Invoke-API POST '/api/checkin/scan' @{ code = $code; eventId = $evt.id }
  if ($scan2.Status -eq 409) { Write-Ok 'Segundo escaneo rechazado con HTTP 409 (entrada ya utilizada)' } else { Write-Fail "El segundo escaneo debió rechazarse con 409 y llegó $($scan2.Status)" }

  Write-Step '8. Pago rechazado (tarjeta terminada en 0000) y liberación de cupos'
  $bad = Invoke-API POST '/api/orders/orders' @{ eventId = $evt.id; sectorId = $sector.id; quantity = 1; cardNumber = '4532111122220000' } $token
  if ($bad.Status -eq 402) { Write-Ok 'Pago rechazado con HTTP 402' } else { Write-Fail "Se esperaba 402 y llegó $($bad.Status)" }

  Write-Step '9. Servicios internos NO expuestos fuera de Docker'
  foreach ($p in 3004, 3006) {
    try { Invoke-WebRequest "http://localhost:$p/health" -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Fail "Puerto $p accesible desde el host" }
    catch { Write-Ok "Puerto $p no accesible desde el host" }
  }

  Write-Step '10. Características de la imagen optimizada'
  docker exec v2-auth sh -c 'echo hola' *> $null
  if (-not $?) { Write-Ok 'Sin shell dentro del contenedor' } else { Write-Fail 'El contenedor tiene shell' }
  $uid = docker exec v2-auth /usr/bin/node -e 'console.log(process.getuid())'
  if ($uid -eq '65532') { Write-Ok 'Proceso corriendo como uid 65532 (no root)' } else { Write-Fail "uid = $uid" }

  Write-Host ''
  if ($script:Failures -eq 0) { Write-Host 'RESULTADO: todas las pruebas pasaron.' -ForegroundColor Green }
  else { Write-Host "RESULTADO: $($script:Failures) prueba(s) fallaron." -ForegroundColor Red; exit 1 }
}

function Stop-V2 {
  Write-Step 'Deteniendo contenedores v2'
  $ids = docker ps -aq --filter 'name=v2-'
  if ($ids) { docker rm -f $ids | Out-Null }
  docker network rm $Net *> $null
  Write-Host 'Listo. El volumen entradasya-v2-pdfs se conserva (borrarlo: docker volume rm entradasya-v2-pdfs).'
}

switch ($Action) {
  'up'     { Start-V2 }
  'test'   { Test-V2 }
  'status' { Show-Status }
  'down'   { Stop-V2 }
}

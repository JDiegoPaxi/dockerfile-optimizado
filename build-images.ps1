# Construye las imágenes de los 8 servicios de EntradasYa y muestra la comparación de tamaños.
# Uso:
#   .\build-images.ps1             -> construye v1 (Dockerfile) y v2 (Dockerfile.optimized)
#   .\build-images.ps1 -Version 2  -> solo la versión optimizada

param([ValidateSet('all', '1', '2')][string]$Version = 'all')

$services = @(
  @{ Name = 'web';           Dir = 'frontend/web' },
  @{ Name = 'auth';          Dir = 'backend/auth' },
  @{ Name = 'events';        Dir = 'backend/events' },
  @{ Name = 'orders';        Dir = 'backend/orders' },
  @{ Name = 'payments';      Dir = 'backend/payments' },
  @{ Name = 'tickets';       Dir = 'backend/tickets' },
  @{ Name = 'notifications'; Dir = 'backend/notifications' },
  @{ Name = 'checkin';       Dir = 'backend/checkin' }
)

foreach ($s in $services) {
  if ($Version -in 'all', '1') {
    Write-Host "==> entradasya/$($s.Name):1.0  (Dockerfile)" -ForegroundColor Yellow
    docker build -t "entradasya/$($s.Name):1.0" -f "$($s.Dir)/Dockerfile" $s.Dir
    if (-not $?) { exit 1 }
  }
  if ($Version -in 'all', '2') {
    Write-Host "==> entradasya/$($s.Name):2.0  (Dockerfile.optimized)" -ForegroundColor Green
    docker build -t "entradasya/$($s.Name):2.0" -f "$($s.Dir)/Dockerfile.optimized" $s.Dir
    if (-not $?) { exit 1 }
  }
}

Write-Host "`nComparación de tamaños (DISK USAGE = descomprimida, CONTENT SIZE = lo que se descarga/sube):" -ForegroundColor Cyan
docker images "entradasya/*"

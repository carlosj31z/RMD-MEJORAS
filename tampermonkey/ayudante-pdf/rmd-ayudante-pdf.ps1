# Ayudante de PDF de «RMD · mejoras de interfaz» (userscript 1.213.0+, cargador 1.12.0+).
# Escucha SOLO en 127.0.0.1:47321. El portal (a través del cargador de Tampermonkey) le manda el Word de un documento citado que trajo de
# SoftExpert; Word de esta PC (oculto, queda abierto para que sea rápido) lo abre en solo lectura, lo exporta a PDF y devuelve el PDF.
# Los archivos intermedios van a %TEMP%\rmd-ayudante-pdf y se borran al terminar cada conversión. No guarda nada en Descargas.
#   GET  /estado                     -> {"ok":true,"version":"1.0.0"}
#   POST /convertir?nombre=<archivo> -> application/pdf (cuerpo: bytes del .doc/.docx/.rtf/.odt)
$ErrorActionPreference = 'Stop'
$VERSION = '1.0.0'
$PUERTO = 47321
$TMP = Join-Path $env:TEMP 'rmd-ayudante-pdf'
New-Item -ItemType Directory -Force -Path $TMP | Out-Null
Get-ChildItem $TMP -File -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

$escucha = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $PUERTO)
try { $escucha.Start() } catch { exit 0 }   # ya hay otro ayudante en el puerto

$script:word = $null
function Obtener-Word {
  if ($script:word) { try { $null = $script:word.Documents.Count; return $script:word } catch { $script:word = $null } }
  $script:word = New-Object -ComObject Word.Application
  $script:word.Visible = $false
  $script:word.DisplayAlerts = 0
  $script:word.ScreenUpdating = $false
  return $script:word
}

function Convertir([byte[]]$datos, [string]$nombre) {
  $ext = [System.IO.Path]::GetExtension($nombre).ToLower()
  if ($ext -notin @('.doc', '.docx', '.rtf', '.odt', '.docm', '.dot', '.dotx')) {
    # sin extensión conocida: .doc si es OLE (D0 CF 11 E0), .docx si es zip (PK)
    if ($datos.Length -gt 4 -and $datos[0] -eq 0xD0 -and $datos[1] -eq 0xCF) { $ext = '.doc' } elseif ($datos.Length -gt 4 -and $datos[0] -eq 0x50 -and $datos[1] -eq 0x4B) { $ext = '.docx' } else { throw "tipo de archivo no soportado ($nombre)" }
  }
  $id = [guid]::NewGuid().ToString('N')
  $entrada = Join-Path $TMP ($id + $ext); $salida = Join-Path $TMP ($id + '.pdf')
  [System.IO.File]::WriteAllBytes($entrada, $datos)
  $doc = $null
  try {
    $w = Obtener-Word
    # Open(FileName, ConfirmConversions, ReadOnly, AddToRecentFiles, PasswordDocument, PasswordTemplate, Revert, WritePasswordDocument, WritePasswordTemplate, Format, Encoding, Visible)
    $doc = $w.Documents.Open($entrada, $false, $true, $false, '', '', $true, '', '', 0, [Type]::Missing, $false)
    $doc.ExportAsFixedFormat($salida, 17)   # wdExportFormatPDF
    return [System.IO.File]::ReadAllBytes($salida)
  } finally {
    if ($doc) { try { $doc.Close(0) } catch { } ; try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) } catch { } }
    Remove-Item $entrada, $salida -Force -ErrorAction SilentlyContinue
  }
}

function Responder($flujo, [int]$codigo, [string]$tipo, [byte[]]$cuerpo) {
  $txt = @{ 200 = 'OK'; 400 = 'Bad Request'; 403 = 'Forbidden'; 404 = 'Not Found'; 500 = 'Internal Server Error' }[$codigo]
  $cab = "HTTP/1.1 $codigo $txt`r`nContent-Type: $tipo`r`nContent-Length: $($cuerpo.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
  $b = [System.Text.Encoding]::ASCII.GetBytes($cab)
  $flujo.Write($b, 0, $b.Length); if ($cuerpo.Length) { $flujo.Write($cuerpo, 0, $cuerpo.Length) }; $flujo.Flush()
}
function Texto([string]$s) { return [System.Text.Encoding]::UTF8.GetBytes($s) }

# Word se abre al arrancar para que la primera conversión no espere
try { $null = Obtener-Word } catch { }

while ($true) {
  $cliente = $escucha.AcceptTcpClient()
  try {
    $cliente.ReceiveTimeout = 60000
    $flujo = $cliente.GetStream()
    # cabeceras
    $buf = New-Object System.IO.MemoryStream; $uno = New-Object byte[] 1; $fin = 0
    while ($fin -lt 4) {
      $n = $flujo.Read($uno, 0, 1); if ($n -le 0) { break }
      $buf.WriteByte($uno[0])
      if (($fin -eq 0 -or $fin -eq 2) -and $uno[0] -eq 13) { $fin++ } elseif (($fin -eq 1 -or $fin -eq 3) -and $uno[0] -eq 10) { $fin++ } else { $fin = 0 }
      if ($buf.Length -gt 65536) { break }
    }
    $lineas = [System.Text.Encoding]::ASCII.GetString($buf.ToArray()) -split "`r`n"
    $primera = $lineas[0] -split ' '
    $metodo = $primera[0]; $ruta = if ($primera.Length -gt 1) { $primera[1] } else { '/' }
    $largo = 0; $origen = ''
    foreach ($l in $lineas) {
      if ($l -match '^Content-Length:\s*(\d+)') { $largo = [int]$Matches[1] }
      if ($l -match '^Origin:\s*(.+)$') { $origen = $Matches[1].Trim() }
    }
    # solo el cargador de Tampermonkey (sin Origin o con el de la extensión) o el portal; nunca otras páginas web
    if ($origen -and $origen -notmatch '^(https://[A-Za-z0-9.-]+\.hana\.ondemand\.com|chrome-extension://[a-z]+|moz-extension://[0-9a-f-]+|null)$') { Responder $flujo 403 'text/plain; charset=utf-8' (Texto 'origen no permitido'); continue }
    if ($metodo -eq 'GET' -and $ruta -eq '/estado') { Responder $flujo 200 'application/json' (Texto ('{"ok":true,"version":"' + $VERSION + '"}')); continue }
    if ($metodo -eq 'POST' -and $ruta -like '/convertir*') {
      if ($largo -le 0 -or $largo -gt 100MB) { Responder $flujo 400 'text/plain; charset=utf-8' (Texto 'archivo vacío o demasiado grande'); continue }
      $datos = New-Object byte[] $largo; $leidos = 0
      while ($leidos -lt $largo) { $n = $flujo.Read($datos, $leidos, $largo - $leidos); if ($n -le 0) { break }; $leidos += $n }
      if ($leidos -lt $largo) { Responder $flujo 400 'text/plain; charset=utf-8' (Texto 'archivo incompleto'); continue }
      $nombre = 'documento.doc'
      if ($ruta -match '[?&]nombre=([^&]+)') { $nombre = [System.Uri]::UnescapeDataString($Matches[1]) -replace '[^A-Za-z0-9_.-]', '_' }
      try { Responder $flujo 200 'application/pdf' (Convertir $datos $nombre) }
      catch { Responder $flujo 500 'text/plain; charset=utf-8' (Texto ("Word no pudo convertir: " + $_.Exception.Message)) }
      continue
    }
    Responder $flujo 404 'text/plain; charset=utf-8' (Texto 'no encontrado')
  } catch {
  } finally {
    try { $cliente.Close() } catch { }
  }
}

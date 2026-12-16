# Ayudante de PDF de «RMD · mejoras de interfaz» (userscript 1.213.0+, cargador 1.12.0+).
# Escucha SOLO en 127.0.0.1:47321. El portal (a través del cargador de Tampermonkey) le manda el Word de un documento citado que trajo de
# SoftExpert; Word (o Excel, para planillas) de esta PC, oculto y abierto para que sea rápido, lo abre en solo lectura, lo exporta a PDF y devuelve el PDF.
# Los archivos intermedios van a %TEMP%\rmd-ayudante-pdf y se borran al terminar cada conversión. No guarda nada en Descargas.
#   GET  /estado                     -> {"ok":true,"version":"1.0.0"}
#   POST /convertir?nombre=<archivo> -> application/pdf (cuerpo: bytes del .doc/.docx/.rtf/.odt/.xls/.xlsx)
$ErrorActionPreference = 'Stop'
$VERSION = '1.1.0'
$PUERTO = 47321
$TMP = Join-Path $env:TEMP 'rmd-ayudante-pdf'
New-Item -ItemType Directory -Force -Path $TMP | Out-Null
Get-ChildItem $TMP -File -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

$escucha = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $PUERTO)
try { $escucha.Start() } catch { exit 0 }   # ya hay otro ayudante en el puerto

$script:word = $null; $script:excel = $null
function Obtener-Word {
  if ($script:word) { try { $null = $script:word.Documents.Count; return $script:word } catch { $script:word = $null } }
  $script:word = New-Object -ComObject Word.Application
  $script:word.Visible = $false
  $script:word.DisplayAlerts = 0
  $script:word.ScreenUpdating = $false
  return $script:word
}
function Obtener-Excel {
  if ($script:excel) { try { $null = $script:excel.Workbooks.Count; return $script:excel } catch { $script:excel = $null } }
  $script:excel = New-Object -ComObject Excel.Application
  $script:excel.Visible = $false
  $script:excel.DisplayAlerts = $false
  $script:excel.ScreenUpdating = $false
  return $script:excel
}

# Vigilante: si una conversión pasa de 90 s (Word o Excel colgado), cierra los Word/Excel abiertos por automatización (/Automation, -Embedding);
# la conversión termina con error y el ayudante sigue atendiendo. Nunca toca los Word/Excel que abrió el usuario.
$MARCA = Join-Path $TMP 'convirtiendo.txt'
$null = Start-Job -ArgumentList $MARCA, $PID -ScriptBlock {
  param($marca, $padre)
  while (Get-Process -Id $padre -ErrorAction SilentlyContinue) {
    Start-Sleep -Seconds 5
    if ((Test-Path $marca) -and ((Get-Date) - (Get-Item $marca).LastWriteTime).TotalSeconds -gt 90) {
      Get-CimInstance Win32_Process -Filter "Name='WINWORD.EXE' OR Name='EXCEL.EXE'" | Where-Object { $_.CommandLine -match '/Automation|-Embedding' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
      Remove-Item $marca -Force -ErrorAction SilentlyContinue
    }
  }
}

$EXT_WORD = @('.doc', '.docx', '.rtf', '.odt', '.docm', '.dot', '.dotx')
$EXT_EXCEL = @('.xls', '.xlsx', '.xlsm', '.ods', '.xlt', '.xltx')
function Convertir([byte[]]$datos, [string]$nombre) {
  $ext = [System.IO.Path]::GetExtension($nombre).ToLower()
  if ($ext -notin ($EXT_WORD + $EXT_EXCEL)) {
    # sin extensión conocida: .doc si es OLE (D0 CF 11 E0), .docx si es zip (PK)
    if ($datos.Length -gt 4 -and $datos[0] -eq 0xD0 -and $datos[1] -eq 0xCF) { $ext = '.doc' } elseif ($datos.Length -gt 4 -and $datos[0] -eq 0x50 -and $datos[1] -eq 0x4B) { $ext = '.docx' } else { throw "tipo de archivo no soportado ($nombre)" }
  }
  $id = [guid]::NewGuid().ToString('N')
  # Path.Combine: con la ruta de Join-Path, ExportAsFixedFormat de Word no termina
  $entrada = [System.IO.Path]::Combine($TMP, $id + $ext); $salida = [System.IO.Path]::Combine($TMP, $id + '.pdf')
  [System.IO.File]::WriteAllBytes($entrada, $datos)
  Set-Content -Path $MARCA -Value $nombre
  $doc = $null; $libro = $null
  try {
    if ($ext -in $EXT_EXCEL) {
      $x = Obtener-Excel
      # Open(FileName, UpdateLinks, ReadOnly)
      $libro = $x.Workbooks.Open($entrada, 0, $true)
      $libro.ExportAsFixedFormat(0, $salida)   # xlTypePDF
    } else {
      $w = Obtener-Word
      # Open(FileName, ConfirmConversions, ReadOnly, AddToRecentFiles, PasswordDocument, PasswordTemplate, Revert, WritePasswordDocument, WritePasswordTemplate, Format, Encoding, Visible)
      $doc = $w.Documents.Open($entrada, $false, $true, $false, '', '', $true, '', '', 0, [Type]::Missing, $false)
      $doc.ExportAsFixedFormat($salida, 17)   # wdExportFormatPDF
    }
    return [System.IO.File]::ReadAllBytes($salida)
  } finally {
    if ($doc) { try { $doc.Close(0) } catch { } ; try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) } catch { } }
    if ($libro) { try { $libro.Close($false) } catch { } ; try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($libro) } catch { } }
    Remove-Item $entrada, $salida, $MARCA -Force -ErrorAction SilentlyContinue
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

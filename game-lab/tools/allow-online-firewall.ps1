$ErrorActionPreference = 'Stop'
$ruleName = 'Light Tabletop Online TCP 8787'
$node = 'C:\Program Files\nodejs\node.exe'
$result = Join-Path $env:TEMP 'light-tabletop-firewall.txt'
try {
  Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue | Remove-NetFirewallRule -ErrorAction SilentlyContinue
  New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8787 -Program $node -Profile Any -RemoteAddress LocalSubnet -Description 'Local online server for Light Tabletop' | Out-Null
  'OK' | Set-Content -LiteralPath $result -Encoding ASCII
} catch {
  $_.Exception.Message | Set-Content -LiteralPath $result -Encoding ASCII
  exit 1
}

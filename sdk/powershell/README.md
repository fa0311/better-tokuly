# Tokuly PowerShell SDK

Tokuly API 用の PowerShell クライアントです。Connect JSON トランスポートで全 123 service / 1154 RPC を呼び出せます。生成カタログ (`sdk/catalog/rpcs.json` 由来) から service 定数と RPC ラッパーを生成します。`.proto` テキストの直接 parse は行いません。

## サポート tier

**Tier 2（generated dynamic SDK）** です。PowerShell 向けに保守されている protobuf ランタイムが事実上存在しないため、typed な generated message 型ではなく、protoJSON `hashtable` ベースの dynamic client を提供します。全 RPC ラッパーは生成され、service 名・method 名の存在検証は descriptor 由来カタログで行います。フィールド単位の型検証はサーバー側で行われます。詳細は「制約」を参照してください。

## 必要条件

- PowerShell 7.0 以上 (`pwsh`)
- 外部モジュール依存なし（`System.Net.Http.HttpClient` のみ使用）
- テスト・mock は実 Tokuly 認証情報なしで動きます

## インストール

レジストリ公開はしていません。リポジトリから直接 import します。

```powershell
Import-Module ./sdk/powershell/Tokuly.psd1 -Force
```

## 使い方

```powershell
$client = New-TokulyClient -BaseUrl 'https://api.tokuly.example' `
  -AccessToken 'YOUR_TOKEN' -ClientPlatform 'powershell/windows'

# 生成ラッパー (タブ補完が効きます)
$caps = Invoke-TokulyIdentityAuthGetAuthCapabilities -Client $client

# 汎用エスケープハッチ (全 1154 RPC)
$res = Invoke-TokulyRpc -Client $client `
  -Service 'tokuly.identity.v1.AuthService' -Method 'SignIn' -Body @{
    identifier = 'alice'
    password   = 'secret'
    client     = @{ platform = 'PLATFORM_ANDROID'; deviceName = 'Pixel 10' }
  }

# サービス単位のプロキシ
$auth = New-TokulyServiceClient -Client $client -Service 'tokuly.identity.v1.AuthService'
$auth.SignIn(@{ identifier = 'alice'; password = 'secret' })

# protoJSON の約束: lowerCamelCase、int64 は文字列、bytes は base64、
# Timestamp は RFC3339、enum は文字列名で渡します
Invoke-TokulyRpc -Client $client `
  -Service 'tokuly.social.v1.FollowService' -Method 'UpdateFollowPrefs' -Body @{
    userId = 'user-1'; muted = $true; muteSeconds = '3600'
  }

# server streaming は1フレームずつパイプラインに流します (全件bufferしません)
Invoke-TokulyGeoLocationWatchFriendLocations -Client $client | ForEach-Object {
  $_.location.userId
}

# エラーは TokulyConnectException として送出され、HTTP status / Connect code・
# message・details / response header / x-tokuly-error / 非JSON raw body を保持します
try {
  Invoke-TokulyRpc -Client $client `
    -Service 'tokuly.identity.v1.AuthService' -Method 'CheckHandle' `
    -Body @{ handle = 'x' }
} catch {
  $err = $_.Exception  # 型名 'TokulyConnectException' で判定してください
  "$($err.HttpStatusCode) $($err.ConnectCode) $($err.Reason) $($err.Message)"
}

# トークンプロバイダ (文字列の代わりに scriptblock も可)
$client2 = New-TokulyClient -BaseUrl $url -AccessToken { (Get-Secret TokulyToken -AsPlainText) }

# カタログ探索
Get-TokulyService
Get-TokulyRpc -Service 'tokuly.geo.v1.LocationService'
```

`examples/Example.ps1` に実行可能な例があります。オフラインモック相手に動かせます。

## ビルド / 生成

```powershell
pwsh -NoProfile -File sdk/powershell/tools/Generate.ps1
```

`s
...[truncated 3881 chars]
![IPCrazy MCP Server — AI エージェント向けプロキシコントロールプレーン](assets/banner.png)

**Language:** [English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

# @ipcrazy/mcp-server — IPCrazy 公式 Agent Skill & MCP サーバー

軽量・ランタイム依存ゼロの **IPCrazy 公式 Model Context Protocol (MCP) サーバー**および **Agent Skill**（`SKILL.md` + `references/`）です。AI コーディングエージェントやデスクトップクライアントから、**IPCrazy** のグローバル動的レジデンシャルプロキシ（229 以上の国・地域）および静的 ISP / Native / Carrier Native **HTTP(S) & SOCKS5** プロキシインフラを安全に管理できます。

**インストール不要の Remote Streamable HTTP MCP**（`https://ipcrazy.com/api/v1/mcp`）と、**ローカル Stdio MCP サーバー**（`npx -y @ipcrazy/mcp-server`）の 2 通りに対応しており、どちらも同一の **22 個の MCP ツール（参照 16 + 更新 6）** を提供します。

---

## 主な特長

- **Remote / Local Stdio の 2 方式に対応**：Streamable HTTP エンドポイント `https://ipcrazy.com/api/v1/mcp` への直接接続に加え、Node.js `>= 20.11.0` 環境での依存関係ゼロなローカル Stdio 実行にも対応。
- **22 個の実運用向け MCP ツール**：残高・取引履歴の確認、動的レジデンシャル用サブアカウントや自動補充ルールの管理、ローテーティング／スティッキー（1〜120 分）HTTP(S)・SOCKS5 認証情報の生成、静的 ISP のリアルタイム在庫確認、見積もり、確認済みのウォレット決済注文・更新までを一貫して操作可能。
- **Agent Skill を標準同梱**：Claude Code、Codex、Cursor、汎用 `.agents` クライアント向けに `ipcrazy-proxy`（`SKILL.md`、`references/tools.md`、`references/safety-rules.md`）をコマンド 1 つで導入可能。
- **課金・セキュリティの安全ガードレール**：顧客スコープ限定 API キー、参照ファーストの運用フロー、およびウォレット引き落とし前の `quoteStoreOrder` → `expected_amount` 厳格一致チェックを強制。

---

## 1. IPCrazy API キーの取得

1. IPCrazy ダッシュボードにサインインし、**[Agent & MCP 連携ページ](https://ipcrazy.com/dashboard/integrations/agent)**（または **[API キー管理ページ](https://ipcrazy.com/dashboard/api-keys)**）を開きます。
2. アカウント用 API キー（`ipc_live_...`）を発行します。
3. ローカル環境変数として設定してください。**API キーをチャットに貼り付けたり、リポジトリにコミットしたりしないでください**：

```bash
export IPCRAZY_API_KEY="ipc_live_<あなたのAPIキー>"
export IPCRAZY_API_ORIGIN="https://ipcrazy.com"   # 任意（既定値: https://ipcrazy.com）
```

> **Windows（PowerShell）：**
> ```powershell
> $env:IPCRAZY_API_KEY = "ipc_live_<あなたのAPIキー>"
> $env:IPCRAZY_API_ORIGIN = "https://ipcrazy.com"
> ```

---

## 2. クイックスタート

### 方法 A：インストール不要の Remote MCP（Streamable HTTP）

Streamable HTTP 対応の MCP クライアントに以下を設定するだけで利用できます：

- **Endpoint URL**：`https://ipcrazy.com/api/v1/mcp`
- **Authorization ヘッダー**：`Authorization: Bearer <IPCRAZY_API_KEY>`

### 方法 B：ローカル Stdio MCP（`npx` / グローバル CLI）

**Node.js `>= 20.11.0`** が必要です。

事前インストールなしで `npx` から直接実行：

```bash
npx -y @ipcrazy/mcp-server
```

またはグローバルインストール：

```bash
npm install --global @ipcrazy/mcp-server
# GitHub から直接インストールする場合:
# npm install --global github:ipcrazy-com/ipcrazy-mcp-server
```

### セットアップ補助 & CLI オプション

`--setup` を実行すると、ローカルの Node パス、ランチャーパス、Skill 配置先、およびクライアント別設定スニペットを表示します：

```bash
npx -y @ipcrazy/mcp-server --setup
# グローバルインストール済みの場合:
ipcrazy-mcp --setup
```

同梱の **IPCrazy Agent Skill** を AI クライアントにインストール：

```bash
ipcrazy-mcp --install-skill claude   # ~/.claude/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill codex    # ~/.codex/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill cursor   # ~/.cursor/skills/ipcrazy-proxy
ipcrazy-mcp --install-skill agents   # ~/.agents/skills/ipcrazy-proxy
```

| オプション | 説明 |
|---|---|
| *（オプションなし）* | ローカル Stdio MCP サーバーを起動（NDJSON および `Content-Length` フレーミングを自動判別） |
| `--setup` | Codex、Claude Code、Cursor 向けのローカルパスおよび登録コマンドを表示 |
| `--install-skill <client>` | 同梱 Agent Skill をインストール（`codex` / `claude` / `cursor` / `agents`） |
| `--version`, `-v` | パッケージバージョンを表示 |
| `--help`, `-h` | ヘルプを表示 |

---

## 3. クライアント別設定例

### Claude Desktop

`claude_desktop_config.json`（macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`、Windows: `%APPDATA%\Claude\claude_desktop_config.json`）に追加：

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<あなたのAPIキー>"
      }
    }
  }
}
```

### Claude Code

**Remote Streamable HTTP（推奨）：**

```bash
claude mcp add --transport http --scope user ipcrazy https://ipcrazy.com/api/v1/mcp \
  --header "Authorization: Bearer $IPCRAZY_API_KEY"
```

**ローカル Stdio：**

```bash
claude mcp add --scope user --transport stdio ipcrazy -- npx -y @ipcrazy/mcp-server
```

Claude Code 向け Agent Skill のインストール：

```bash
npx -y @ipcrazy/mcp-server --install-skill claude
```

### Cursor

`~/.cursor/mcp.json`（またはプロジェクト内の `.cursor/mcp.json`）に追加します。

**ローカル Stdio（ローカル環境変数を参照）：**

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "${env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

**Remote Streamable HTTP：**

```json
{
  "mcpServers": {
    "ipcrazy": {
      "url": "https://ipcrazy.com/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer ${env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

### Codex

`~/.codex/config.toml` に追加：

```toml
[mcp_servers.ipcrazy]
command = "npx"
args = ["-y", "@ipcrazy/mcp-server"]
env_vars = ["IPCRAZY_API_ORIGIN", "IPCRAZY_API_KEY"]
```

Codex 向け Agent Skill のインストール：

```bash
npx -y @ipcrazy/mcp-server --install-skill codex
```

### Windsurf

`~/.codeium/windsurf/mcp_config.json` に追加：

```json
{
  "mcpServers": {
    "ipcrazy": {
      "command": "npx",
      "args": ["-y", "@ipcrazy/mcp-server"],
      "env": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "ipc_live_<あなたのAPIキー>"
      }
    }
  }
}
```

### OpenCode

`opencode.json` に追加：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ipcrazy": {
      "type": "local",
      "command": ["npx", "-y", "@ipcrazy/mcp-server"],
      "environment": {
        "IPCRAZY_API_ORIGIN": "https://ipcrazy.com",
        "IPCRAZY_API_KEY": "{env:IPCRAZY_API_KEY}"
      }
    }
  }
}
```

---

## 4. MCP ツールリファレンス（全 22 ツール）

Remote Streamable HTTP とローカル Stdio の両方で、同一の **22 ツール（参照 16 + 更新 6）** が利用できます。詳細は [`skill/references/tools.md`](skill/references/tools.md) および [`bundle-manifest.json`](bundle-manifest.json) を参照してください。

### アカウント & ウォレット（参照 3）

| ツール名 | アクセス | 用途 |
|---|---|---|
| `getDashboardSummary` | 参照 | ウォレット残高、稼働中の静的プロキシ数、動的 GB 残量、最近の注文概要を取得 |
| `getWalletBalance` | 参照 | 利用可能および保留中の USD ウォレット残高を取得 |
| `listWalletTransactions` | 参照 | 最近のウォレット取引履歴（チャージ、購入、更新、返金）を取得 |

### 動的レジデンシャル通信量 & サブアカウント（参照 5 / 更新 3）

| ツール名 | アクセス | 用途 |
|---|---|---|
| `listDynamicOverview` | 参照 | 動的サブアカウント一覧、残り GB、クォータ、利用権・前提条件を確認 |
| `listDynamicRegions` | 参照 | 選択可能な国・州／省・都市を取得（`COUNTRY` / `PROVINCE` / `CITY`） |
| `listDynamicDailyUsage` | 参照 | 日付範囲・サブアカウント別の日次動的トラフィック消費量（GB）を取得 |
| `generateDynamicProxyCredentials` | 参照 | HTTP(S)/SOCKS5 接続用ホスト・ポート・ユーザー名・パスワードを生成（`ROTATING` または 1〜120 分の `STICKY`） |
| `getDynamicAutoRefill` | 参照 | ウォレット自動補充ルール設定を取得 |
| `createDynamicSubaccount` | 更新 | GB クォータ付きの動的サブアカウントを作成（べき等） |
| `updateDynamicSubaccount` | 更新 | サブアカウント名・GB クォータ更新、一時停止／再開（楽観ロック用 `version` 必須） |
| `updateDynamicAutoRefill` | 更新 | 動的トラフィック自動補充ルールの有効化・更新・無効化 |

### カタログ・在庫・見積もり・注文（参照 5 / 課金更新 1）

| ツール名 | アクセス | 用途 |
|---|---|---|
| `getStoreCatalog` | 参照 | 動的プランおよび静的 ISP / Native / Carrier Native の対応地域・料金一覧を取得 |
| `getStaticInventory` | 参照 | `ISP`、`ISP_NATIVE`、`ISP_CARRIER_NATIVE` のリアルタイム在庫を確認 |
| `quoteStoreOrder` | 参照 | サーバー側の正式な USD 見積もりを取得（`dynamic` / `static` / `renewal`、任意の `promo_code` に対応） |
| `listOrders` | 参照 | 購入および更新注文の履歴一覧を取得 |
| `getOrderDetail` | 参照 | 単一注文の詳細仕様と請求ステータスを取得 |
| `checkoutStoreOrder` | **更新（課金ゲート付き）** | `quoteStoreOrder` の正確な `expected_amount` を用いてウォレット決済注文・更新を実行 |

### 静的 ISP リソース & 更新管理（参照 3 / 更新 2）

| ツール名 | アクセス | 用途 |
|---|---|---|
| `listStaticResources` | 参照 | 保有する静的プロキシ、状態、有効期限、自動更新設定、メモを一覧表示 |
| `getStaticProxyCredentials` | 参照 | 稼働中の静的プロキシの接続ホスト・ポート・プロトコル・ユーザー名・パスワードを取得 |
| `getStaticRenewalForecast` | 参照 | 今後の静的プロキシ自動更新予定と見積もり USD 合計を取得 |
| `setStaticAutoRenew` | 更新 | 自動更新のオン／オフ切替および更新期間（対応地域で `7` / `30` / `90` 日）を設定 |
| `setStaticResourceNote` | 更新 | 静的プロキシに管理用メモを追加または更新 |

---

## 5. 安全性と確認ルール

同梱の Agent Skill（[`skill/SKILL.md`](skill/SKILL.md) および [`skill/references/safety-rules.md`](skill/references/safety-rules.md)）は以下の安全ガイドラインを強制します：

1. **参照ツール優先**：変更や注文を提案する前に、必ず参照ツール（`getDashboardSummary`、`getWalletBalance`、`listDynamicOverview`、`listStaticResources`、`getStoreCatalog`、`getStaticInventory`）で現状を確認します。
2. **課金前の見積もり＆ユーザー明示確認**：残高・在庫の確認と `quoteStoreOrder` による正式見積もりを行い、商品種別・地域・数量・期間・USD 合計額をユーザーに提示して明示的な承認を得るまで `checkoutStoreOrder` は実行しません。見積もり時と価格が変動した場合は、API が `PRICE_CHANGED` で安全に拒否します。
3. **顧客スコープ限定の API キー**：`ipc_live_...` キーは顧客向けプロキシ・ウォレット参照・注文・MCP 操作に限定されており、管理 API へのアクセス、パスワード／MFA 変更、他 API キーの発行・失効はできません。
4. **シークレット保護**：`IPCRAZY_API_KEY` はローカル環境変数のみで管理します。プロキシパスワードは明示的な要求がない限り要約内でマスク表示（例：`****abcd`）されます。
5. **ゲートウェイ情報の厳密取得**：接続用の `host`、`port`、`protocol`、`username`、`password` は必ず `generateDynamicProxyCredentials` または `getStaticProxyCredentials` から取得し、静的出口 IP からゲートウェイホスト名を推測しません。
6. **B2B 法人プロキシ用途とポリシー**：IPCrazy はクロスボーダー EC、ローカライゼーション QA、広告検証、SEO/SERP モニタリング、市場調査、AI データパイプライン向けの海外 HTTP(S) / SOCKS5 プロキシインフラを提供しています。スパム対策ポリシーにより、静的 ISP プランでは送信 SMTP ポート（`25`、`465`、`587`）がブロックされます。

---

## 6. 自然言語プロンプト例

接続後は、AI エージェントに次のように自然言語で指示できます：

- *「IPCrazy のウォレット残高、動的レジデンシャルの残り GB、7 日以内に期限切れになる静的 ISP プロキシを確認して。」*
- *「`scraper-prod` サブアカウントを使って、米国カリフォルニアの 30 分スティッキー HTTP プロキシ接続情報を生成して。」*
- *「イギリスと日本の `ISP_NATIVE` 静的プロキシのリアルタイム在庫を確認して、2 IP・30 日間の見積もりを出して（まだ購入しないで）。」*
- *「`qa-eu` という名前で 15 GB クォータの動的レジデンシャルサブアカウントを作成して。」*
- *「今後の静的プロキシ自動更新予定を確認して、米国東部の静的プロキシの 30 日自動更新を有効にして。」*
- *「ドイツの静的 ISP プロキシに `SERP-worker-02` というメモを付けて、SOCKS5 接続情報を表示して。」*

---

## 7. トラブルシューティング

| 症状・エラー | 原因と対処法 |
|---|---|
| `Missing IPCRAZY_API_KEY environment variable`（`-32001`） | `IPCRAZY_API_KEY` が未設定です。ローカル環境変数またはクライアント設定の `env` に設定し、クライアントを再起動してください。 |
| `IPCrazy API key was rejected (HTTP 401)` | API キーが無効または失効しています。[ipcrazy.com/dashboard/api-keys](https://ipcrazy.com/dashboard/api-keys) でキーとアカウント認証状態を確認してください。 |
| `IPCRAZY_API_ORIGIN must use https://`（`-32002`） | `IPCRAZY_API_ORIGIN` には `https://ipcrazy.com` のような HTTPS オリジンのみを指定してください（`/api/v1` パスや認証情報は含めないでください）。 |
| `checkoutStoreOrder` で `PRICE_CHANGED` が発生 | 見積もり取得後に価格またはプロモ割引が変更されました。`quoteStoreOrder` を再実行し、最新の `expected_amount` を確認のうえ再試行してください。 |
| `npx` 実行時に構文エラーや Node バージョンエラーが出る | **Node.js `>= 20.11.0`** にアップグレードしてください（`node -v` で確認）。 |
| AI クライアントが `ipcrazy-proxy` スキルを認識しない | `ipcrazy-mcp --install-skill <claude\|codex\|cursor\|agents>` を実行し、AI クライアントを再起動してください。 |

---

## 8. 開発とテスト

```bash
npm test
npm run setup
```

---

## リンク & サポート

- **公式サイト**：[https://ipcrazy.com](https://ipcrazy.com)
- **ドキュメント**：[https://docs.ipcrazy.com](https://docs.ipcrazy.com)
- **Agent & MCP ダッシュボード**：[https://ipcrazy.com/dashboard/integrations/agent](https://ipcrazy.com/dashboard/integrations/agent)
- **X (Twitter)**：[https://x.com/IPCrazy_com](https://x.com/IPCrazy_com)

## ライセンス

MIT © [IPCrazy](https://ipcrazy.com)

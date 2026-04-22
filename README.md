# BASISPOINT FAQ

BASISPOINTに関するよくある質問（FAQ）を蓄積・検索できるシングルページWebアプリです。

## 特徴

- FAQの追加 / 編集 / 削除
- キーワード検索（質問・回答・タグ・カテゴリ横断、ヒット箇所をハイライト）
- カテゴリ・タグによる分類、カテゴリでの絞り込み
- 更新日 / 作成日 / 質問名でのソート
- ブラウザの `localStorage` によるデータ永続化（サーバー不要）
- JSONでのエクスポート / インポート（バックアップ・共有）
- レスポンシブ対応 / キーボードショートカット（Ctrl/⌘ + K で検索フォーカス）

## 使い方

ビルド不要の静的ファイルです。以下のいずれかで開いてください。

```bash
# 方法1: そのままブラウザで開く
open index.html   # macOS
xdg-open index.html   # Linux

# 方法2: 簡易HTTPサーバーで配信
python3 -m http.server 8080
# → http://localhost:8080
```

初回起動時にサンプルFAQが自動で登録されます。

## ファイル構成

- `index.html` — 画面マークアップ
- `styles.css` — スタイル（BASISPOINTテーマカラー）
- `app.js` — FAQの状態管理・描画・永続化ロジック

# 領収書スキャナー (Receipt Scanner)

領収書をスキャンして背景を削除し、PDFとして保存するPythonアプリケーションです。

## 機能

- 📸 画像ファイルから領収書を読み込み
- 🎨 背景を自動削除（2つの方法から選択可能）
- 🔄 画像の自動回転
- ✨ 画像強調処理（コントラストと明度の調整）
- 📄 PDFファイルとして保存
- 📚 複数の領収書を1つのPDFにまとめる

## インストール

### 必要条件

- Python 3.8以上
- pip

### セットアップ

```bash
# リポジトリをクローン
git clone <repository-url>
cd gittrain

# 依存関係をインストール
pip install -r requirements.txt
```

## 使用方法

### 基本的な使用方法

```bash
# 単一の領収書をスキャンしてPDFに変換
python main.py 領収書.jpg -o output/領収書.pdf

# 複数の領収書を1つのPDFにまとめる
python main.py 領収書1.jpg 領収書2.jpg 領収書3.jpg -o output/領収書まとめ.pdf
```

### オプション

```bash
# 背景削除方法を指定（adaptive または grabcut）
python main.py 領収書.jpg -o output/領収書.pdf -m grabcut

# 画像強調を無効にする
python main.py 領収書.jpg -o output/領収書.pdf --no-enhance

# 自動回転を無効にする
python main.py 領収書.jpg -o output/領収書.pdf --no-rotate

# 処理済み画像も保存する
python main.py 領収書.jpg -o output/領収書.pdf --save-processed
```

### すべてのオプション

```
使用方法: main.py [-h] -o OUTPUT [-m {adaptive,grabcut}] [--no-enhance]
                 [--no-rotate] [--save-processed] input [input ...]

引数:
  input                 入力画像ファイル（複数指定可能）
  -o, --output OUTPUT   出力PDFファイルのパス
  -m, --method          背景削除方法（デフォルト: adaptive）
                        - adaptive: 適応的二値化（高速、ほとんどの領収書に適している）
                        - grabcut: GrabCut法（より精度が高いが遅い）
  --no-enhance          画像強調を無効にする
  --no-rotate           自動回転を無効にする
  --save-processed      処理済み画像も保存する
```

## プロジェクト構造

```
gittrain/
├── receipt_scanner/        # メインパッケージ
│   ├── __init__.py        # パッケージ初期化
│   ├── image_processor.py # 画像処理モジュール
│   ├── pdf_generator.py   # PDF生成モジュール
│   └── scanner.py         # スキャナーメインモジュール
├── output/                 # 出力ファイル（PDF、処理済み画像）
├── examples/               # サンプル画像
├── main.py                 # エントリーポイント
├── requirements.txt        # 依存関係
└── README.md              # このファイル
```

## 技術詳細

### 画像処理パイプライン

1. **画像読み込み**: OpenCVを使用して画像を読み込み
2. **自動回転**: Hough変換で線を検出し、テキストが水平になるように回転
3. **背景削除**:
   - **Adaptive方法**: グレースケール変換 → ノイズ除去 → 適応的二値化 → 輪郭検出 → トリミング
   - **GrabCut方法**: GrabCutアルゴリズムで前景と背景を分離
4. **画像強調**: CLAHE（コントラスト制限適応ヒストグラム平坦化）で画質向上
5. **PDF生成**: img2pdfライブラリで高品質PDFを生成

### 使用ライブラリ

- **OpenCV**: 画像処理と解析
- **NumPy**: 数値計算と配列操作
- **Pillow**: 画像形式変換
- **img2pdf**: PDFファイル生成
- **scikit-image**: 高度な画像処理

## トラブルシューティング

### 背景がうまく削除されない場合

- `-m grabcut` オプションを試してください（より精度が高い方法）
- 画像の明るさやコントラストを調整してから再度試してください

### 画像が正しく回転しない場合

- `--no-rotate` オプションで自動回転を無効にし、事前に画像を回転させてください

### PDF生成エラーが発生する場合

- 入力画像のフォーマットが正しいか確認してください（JPEG、PNG推奨）
- 出力ディレクトリへの書き込み権限があることを確認してください

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 貢献

プルリクエストは歓迎します！大きな変更の場合は、まずissueを開いて変更内容を議論してください。
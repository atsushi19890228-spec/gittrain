#!/usr/bin/env python3
"""
領収書スキャナー - メインアプリケーション
"""

import argparse
import os
import sys
from receipt_scanner.scanner import ReceiptScanner


def main():
    parser = argparse.ArgumentParser(
        description='領収書をスキャンして背景を削除し、PDFとして保存します'
    )

    parser.add_argument(
        'input',
        nargs='+',
        help='入力画像ファイル（複数指定可能）'
    )

    parser.add_argument(
        '-o', '--output',
        required=True,
        help='出力PDFファイルのパス'
    )

    parser.add_argument(
        '-m', '--method',
        choices=['adaptive', 'grabcut'],
        default='adaptive',
        help='背景削除方法（デフォルト: adaptive）'
    )

    parser.add_argument(
        '--no-enhance',
        action='store_true',
        help='画像強調を無効にする'
    )

    parser.add_argument(
        '--no-rotate',
        action='store_true',
        help='自動回転を無効にする'
    )

    parser.add_argument(
        '--save-processed',
        action='store_true',
        help='処理済み画像も保存する'
    )

    args = parser.parse_args()

    # 入力ファイルの存在確認
    for input_file in args.input:
        if not os.path.exists(input_file):
            print(f"エラー: 入力ファイルが見つかりません: {input_file}")
            sys.exit(1)

    # 出力ディレクトリを作成
    output_dir = os.path.dirname(args.output)
    if output_dir and not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # スキャナーを初期化
    scanner = ReceiptScanner()

    print("=" * 60)
    print("領収書スキャナー")
    print("=" * 60)

    # 処理を実行
    if len(args.input) == 1:
        # 単一画像の処理
        result = scanner.process_receipt(
            input_path=args.input[0],
            output_pdf_path=args.output,
            remove_bg_method=args.method,
            enhance=not args.no_enhance,
            auto_rotate=not args.no_rotate,
            save_processed_image=args.save_processed
        )

        if result['success']:
            print("\n" + "=" * 60)
            print("処理が完了しました!")
            print(f"出力PDF: {result['output_pdf_path']}")
            if result['processed_image_path']:
                print(f"処理済み画像: {result['processed_image_path']}")
            print("=" * 60)
        else:
            print(f"\nエラー: {result['error']}")
            sys.exit(1)

    else:
        # 複数画像の処理
        result = scanner.process_multiple_receipts(
            input_paths=args.input,
            output_pdf_path=args.output,
            remove_bg_method=args.method,
            enhance=not args.no_enhance,
            auto_rotate=not args.no_rotate
        )

        print("\n" + "=" * 60)
        if result['success']:
            print("処理が完了しました!")
            print(f"処理した画像: {result['processed_count']}/{result['total_count']}")
            print(f"出力PDF: {result['output_pdf_path']}")
        else:
            print("処理に失敗しました")
            print(f"処理した画像: {result['processed_count']}/{result['total_count']}")

        if result['errors']:
            print("\nエラー:")
            for error in result['errors']:
                print(f"  - {error}")

        print("=" * 60)

        if not result['success']:
            sys.exit(1)


if __name__ == '__main__':
    main()

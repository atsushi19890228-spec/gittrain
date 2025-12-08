"""
領収書スキャナーのメインモジュール
"""

from .image_processor import ImageProcessor
from .pdf_generator import PDFGenerator
import os


class ReceiptScanner:
    """領収書スキャナーのメインクラス"""

    def __init__(self):
        self.image_processor = ImageProcessor()
        self.pdf_generator = PDFGenerator()

    def process_receipt(self, input_path, output_pdf_path,
                       remove_bg_method='adaptive',
                       enhance=True,
                       auto_rotate=True,
                       save_processed_image=True):
        """
        領収書を処理してPDFとして保存

        Args:
            input_path: 入力画像ファイルのパス
            output_pdf_path: 出力PDFファイルのパス
            remove_bg_method: 背景削除方法 ('adaptive' または 'grabcut')
            enhance: 画像強調を実行するか
            auto_rotate: 自動回転を実行するか
            save_processed_image: 処理済み画像も保存するか

        Returns:
            処理結果の辞書
        """
        result = {
            'success': False,
            'input_path': input_path,
            'output_pdf_path': None,
            'processed_image_path': None,
            'error': None
        }

        try:
            # 画像を読み込む
            print(f"画像を読み込んでいます: {input_path}")
            self.image_processor.load_image(input_path)

            # 自動回転
            if auto_rotate:
                print("画像を自動回転しています...")
                self.image_processor.auto_rotate()

            # 背景を削除
            print(f"背景を削除しています（方法: {remove_bg_method}）...")
            self.image_processor.remove_background(method=remove_bg_method)

            # 画像強調
            if enhance:
                print("画像を強調しています...")
                self.image_processor.enhance_image()

            # 処理済み画像を保存（オプション）
            if save_processed_image:
                base_name = os.path.splitext(os.path.basename(input_path))[0]
                processed_image_path = os.path.join(
                    'output',
                    f"{base_name}_processed.png"
                )
                os.makedirs('output', exist_ok=True)
                self.image_processor.save_image(processed_image_path)
                result['processed_image_path'] = processed_image_path
                print(f"処理済み画像を保存しました: {processed_image_path}")

            # PDFを生成
            print("PDFを生成しています...")
            pil_image = self.image_processor.get_processed_image_pil()
            self.pdf_generator.generate_pdf_from_single_image(
                pil_image, output_pdf_path
            )

            result['success'] = True
            result['output_pdf_path'] = output_pdf_path
            print(f"PDFを保存しました: {output_pdf_path}")

            return result

        except Exception as e:
            result['error'] = str(e)
            print(f"エラーが発生しました: {str(e)}")
            return result

    def process_multiple_receipts(self, input_paths, output_pdf_path,
                                  remove_bg_method='adaptive',
                                  enhance=True,
                                  auto_rotate=True):
        """
        複数の領収書を処理して1つのPDFとして保存

        Args:
            input_paths: 入力画像ファイルパスのリスト
            output_pdf_path: 出力PDFファイルのパス
            remove_bg_method: 背景削除方法
            enhance: 画像強調を実行するか
            auto_rotate: 自動回転を実行するか

        Returns:
            処理結果の辞書
        """
        result = {
            'success': False,
            'processed_count': 0,
            'total_count': len(input_paths),
            'output_pdf_path': None,
            'errors': []
        }

        try:
            # PDFジェネレーターをクリア
            self.pdf_generator.clear_images()

            # 各画像を処理
            for i, input_path in enumerate(input_paths, 1):
                print(f"\n[{i}/{len(input_paths)}] 処理中: {input_path}")

                try:
                    # 画像を読み込む
                    self.image_processor.load_image(input_path)

                    # 自動回転
                    if auto_rotate:
                        self.image_processor.auto_rotate()

                    # 背景を削除
                    self.image_processor.remove_background(method=remove_bg_method)

                    # 画像強調
                    if enhance:
                        self.image_processor.enhance_image()

                    # PDFに画像を追加
                    pil_image = self.image_processor.get_processed_image_pil()
                    self.pdf_generator.add_image(pil_image)

                    result['processed_count'] += 1

                except Exception as e:
                    error_msg = f"{input_path}: {str(e)}"
                    result['errors'].append(error_msg)
                    print(f"エラー: {error_msg}")

            # PDFを生成
            if result['processed_count'] > 0:
                print(f"\nPDFを生成しています（{result['processed_count']}枚の画像）...")
                self.pdf_generator.generate_pdf(output_pdf_path)
                result['success'] = True
                result['output_pdf_path'] = output_pdf_path
                print(f"PDFを保存しました: {output_pdf_path}")
            else:
                raise Exception("処理できた画像がありません")

            return result

        except Exception as e:
            result['errors'].append(str(e))
            print(f"エラーが発生しました: {str(e)}")
            return result

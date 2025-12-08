"""
PDF生成モジュール
処理済み画像をPDFファイルとして保存
"""

import img2pdf
from PIL import Image
import io
import os


class PDFGenerator:
    """PDFファイルを生成するクラス"""

    def __init__(self):
        self.images = []

    def add_image(self, image):
        """
        PDF追加する画像を追加

        Args:
            image: PIL Image オブジェクトまたは画像ファイルパス
        """
        if isinstance(image, str):
            # ファイルパスの場合
            if not os.path.exists(image):
                raise FileNotFoundError(f"画像ファイルが見つかりません: {image}")
            self.images.append(image)
        elif isinstance(image, Image.Image):
            # PIL Imageの場合
            self.images.append(image)
        else:
            raise ValueError("画像はPIL Imageまたはファイルパスでなければなりません")

    def clear_images(self):
        """追加された画像をクリア"""
        self.images = []

    def generate_pdf(self, output_path, title=None):
        """
        PDFファイルを生成

        Args:
            output_path: 出力PDFファイルのパス
            title: PDFのタイトル（オプション）
        """
        if not self.images:
            raise ValueError("PDF生成する画像が追加されていません")

        try:
            # 画像をバイトデータに変換
            image_bytes = []

            for img in self.images:
                if isinstance(img, str):
                    # ファイルパスの場合
                    with open(img, 'rb') as f:
                        image_bytes.append(f.read())
                elif isinstance(img, Image.Image):
                    # PIL Imageの場合
                    img_byte_arr = io.BytesIO()
                    # RGBモードに変換（透明度がある場合）
                    if img.mode in ('RGBA', 'LA', 'P'):
                        # 白背景を作成
                        background = Image.new('RGB', img.size, (255, 255, 255))
                        if img.mode == 'P':
                            img = img.convert('RGBA')
                        background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                        img = background
                    elif img.mode != 'RGB':
                        img = img.convert('RGB')

                    img.save(img_byte_arr, format='PNG')
                    image_bytes.append(img_byte_arr.getvalue())

            # PDFを生成
            pdf_bytes = img2pdf.convert(image_bytes)

            # ファイルに書き込み
            with open(output_path, 'wb') as f:
                f.write(pdf_bytes)

            return output_path

        except Exception as e:
            raise Exception(f"PDF生成中にエラーが発生しました: {str(e)}")

    def generate_pdf_from_single_image(self, image, output_path):
        """
        1枚の画像からPDFを生成（便利メソッド）

        Args:
            image: PIL Imageオブジェクトまたは画像ファイルパス
            output_path: 出力PDFファイルのパス
        """
        self.clear_images()
        self.add_image(image)
        return self.generate_pdf(output_path)

    @staticmethod
    def images_to_pdf(image_paths, output_path):
        """
        複数の画像ファイルを1つのPDFに変換（静的メソッド）

        Args:
            image_paths: 画像ファイルパスのリスト
            output_path: 出力PDFファイルのパス
        """
        generator = PDFGenerator()
        for image_path in image_paths:
            generator.add_image(image_path)
        return generator.generate_pdf(output_path)

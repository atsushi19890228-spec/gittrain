"""
画像処理モジュール
領収書画像から背景を削除し、クリーンな画像を生成
"""

import cv2
import numpy as np
from PIL import Image


class ImageProcessor:
    """領収書画像を処理するクラス"""

    def __init__(self):
        self.original_image = None
        self.processed_image = None

    def load_image(self, image_path):
        """画像を読み込む"""
        self.original_image = cv2.imread(image_path)
        if self.original_image is None:
            raise ValueError(f"画像を読み込めません: {image_path}")
        return self.original_image

    def remove_background(self, method='adaptive'):
        """
        背景を削除する

        Args:
            method: 'adaptive' (適応的二値化) または 'grabcut' (GrabCut法)
        """
        if self.original_image is None:
            raise ValueError("画像が読み込まれていません")

        if method == 'adaptive':
            self.processed_image = self._remove_background_adaptive()
        elif method == 'grabcut':
            self.processed_image = self._remove_background_grabcut()
        else:
            raise ValueError(f"不明な方法: {method}")

        return self.processed_image

    def _remove_background_adaptive(self):
        """適応的二値化を使用して背景を削除"""
        # グレースケールに変換
        gray = cv2.cvtColor(self.original_image, cv2.COLOR_BGR2GRAY)

        # ノイズ除去
        denoised = cv2.fastNlMeansDenoising(gray, None, 10, 7, 21)

        # 適応的二値化
        binary = cv2.adaptiveThreshold(
            denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY, 11, 2
        )

        # 輪郭検出
        contours, _ = cv2.findContours(
            binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
        )

        # 最大の輪郭を見つける（領収書と仮定）
        if contours:
            largest_contour = max(contours, key=cv2.contourArea)

            # 輪郭の境界ボックスを取得
            x, y, w, h = cv2.boundingRect(largest_contour)

            # 領収書部分をトリミング
            cropped = self.original_image[y:y+h, x:x+w]

            # 白い背景を作成
            result = np.ones_like(cropped) * 255

            # トリミングした画像をコピー
            result = cropped.copy()

            return result
        else:
            return self.original_image

    def _remove_background_grabcut(self):
        """GrabCut法を使用して背景を削除"""
        # マスクを初期化
        mask = np.zeros(self.original_image.shape[:2], np.uint8)

        # GrabCutアルゴリズム用の一時配列
        bgd_model = np.zeros((1, 65), np.float64)
        fgd_model = np.zeros((1, 65), np.float64)

        # 領収書が中央にあると仮定して矩形を定義
        height, width = self.original_image.shape[:2]
        rect = (int(width*0.05), int(height*0.05),
                int(width*0.9), int(height*0.9))

        # GrabCutを適用
        cv2.grabCut(self.original_image, mask, rect, bgd_model, fgd_model,
                    5, cv2.GC_INIT_WITH_RECT)

        # マスクを作成（前景と推定される部分を1に）
        mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')

        # 白い背景を作成
        result = np.ones_like(self.original_image) * 255

        # 前景部分をコピー
        result = self.original_image * mask2[:, :, np.newaxis] + \
                 result * (1 - mask2[:, :, np.newaxis])

        return result.astype(np.uint8)

    def enhance_image(self):
        """画像を強調処理"""
        if self.processed_image is None:
            raise ValueError("処理済み画像がありません")

        # コントラストと明度を調整
        lab = cv2.cvtColor(self.processed_image, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)

        # CLAHEを適用（コントラスト制限適応ヒストグラム平坦化）
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l = clahe.apply(l)

        # 画像を結合
        enhanced = cv2.merge([l, a, b])
        self.processed_image = cv2.cvtColor(enhanced, cv2.COLOR_LAB2BGR)

        return self.processed_image

    def auto_rotate(self):
        """画像を自動回転（テキストが水平になるように）"""
        if self.processed_image is None:
            image = self.original_image
        else:
            image = self.processed_image

        # グレースケールに変換
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # エッジ検出
        edges = cv2.Canny(gray, 50, 150, apertureSize=3)

        # 線を検出
        lines = cv2.HoughLines(edges, 1, np.pi / 180, 200)

        if lines is not None:
            # 角度を計算
            angles = []
            for rho, theta in lines[:, 0]:
                angle = np.degrees(theta) - 90
                angles.append(angle)

            # 中央値を取得
            median_angle = np.median(angles)

            # 画像を回転
            height, width = image.shape[:2]
            center = (width // 2, height // 2)
            rotation_matrix = cv2.getRotationMatrix2D(center, median_angle, 1.0)
            rotated = cv2.warpAffine(image, rotation_matrix, (width, height),
                                     borderMode=cv2.BORDER_CONSTANT,
                                     borderValue=(255, 255, 255))

            if self.processed_image is None:
                self.original_image = rotated
            else:
                self.processed_image = rotated

            return rotated

        return image

    def get_processed_image_pil(self):
        """処理済み画像をPIL形式で取得"""
        if self.processed_image is None:
            raise ValueError("処理済み画像がありません")

        # BGRからRGBに変換
        rgb_image = cv2.cvtColor(self.processed_image, cv2.COLOR_BGR2RGB)
        return Image.fromarray(rgb_image)

    def save_image(self, output_path):
        """処理済み画像を保存"""
        if self.processed_image is None:
            raise ValueError("処理済み画像がありません")

        cv2.imwrite(output_path, self.processed_image)
        return output_path

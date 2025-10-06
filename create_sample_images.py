from PIL import Image, ImageDraw, ImageFont
import os

# 建立簡單的示範圖片
def create_sample_image(text, filename, color):
    # 建立圖片
    img = Image.new('RGB', (400, 300), color='white')
    draw = ImageDraw.Draw(img)
    
    # 在圖片中央繪製文字
    text_bbox = draw.textbbox((0, 0), text, font=None)
    text_width = text_bbox[2] - text_bbox[0]
    text_height = text_bbox[3] - text_bbox[1]
    
    x = (400 - text_width) / 2
    y = (300 - text_height) / 2
    
    # 繪製背景矩形
    draw.rectangle([50, 50, 350, 250], fill=color, outline='black', width=3)
    
    # 繪製文字
    draw.text((200, 150), text, fill='white', anchor='mm')
    
    # 儲存圖片
    img.save(f'static/images/{filename}')

# 建立範例圖片
fruit_images = [
    ('🍎 蘋果', 'apple.jpg', '#ff6b6b'),
    ('🍌 香蕉', 'banana.jpg', '#ffd93d'),
    ('🍊 橘子', 'orange.jpg', '#ff9a00'),
    ('🍉 西瓜', 'watermelon.jpg', '#6bcf7f'),
    ('🍇 葡萄', 'grape.jpg', '#a569bd'),
]

scenario_images = [
    ('🤢 肚子痛', 'stomach_ache.jpg', '#ff4757'),
    ('😋 餓了', 'hungry.jpg', '#ffa502'),
    ('🥤 口渴', 'thirsty.jpg', '#3742fa'),
    ('😴 累了', 'tired.jpg', '#5f27cd'),
    ('😊 開心', 'happy.jpg', '#00d2d3'),
]

# 建立水果圖片
for text, filename, color in fruit_images:
    create_sample_image(text, filename, color)

# 建立情境圖片
for text, filename, color in scenario_images:
    create_sample_image(text, filename, color)

print("所有示範圖片已建立完成！")
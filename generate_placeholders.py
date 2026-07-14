# 生成球场详情页 banner 占位图（免费=绿，收费=橙）
from PIL import Image, ImageDraw

OUT = '/Users/zhugehao/WorkBuddy/2026-07-01-12-56-19/court_finder/miniprogram/images'
W, H = 600, 360

def gradient(c1, c2):
    img = Image.new('RGB', (W, H), c1)
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        r = int(c1[0] + (c2[0] - c1[0]) * t)
        g = int(c1[1] + (c2[1] - c1[1]) * t)
        b = int(c1[2] + (c2[2] - c1[2]) * t)
        d.line([(0, y), (W, y)], fill=(r, g, b))
    return img

# 免费：绿系渐变
free = gradient((7, 193, 96), (16, 145, 90))
free.save(f'{OUT}/court-banner-free.png')

# 收费：橙系渐变
paid = gradient((250, 140, 0), (240, 100, 40))
paid.save(f'{OUT}/court-banner-paid.png')

print('占位 banner 生成完成：court-banner-free.png / court-banner-paid.png')

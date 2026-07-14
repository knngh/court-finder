#!/usr/bin/env python3
"""生成小程序所需的 tabBar 图标和 marker 图标 (PNG)"""

import os
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'miniprogram', 'images')
os.makedirs(OUTPUT_DIR, exist_ok=True)


def draw_circle(draw, cx, cy, r, fill):
    """画实心圆"""
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)


def draw_rect(draw, x, y, w, h, fill):
    """画实心矩形"""
    draw.rectangle([x, y, x + w, y + h], fill=fill)


def draw_map_icon(size=64, color='#1aad19'):
    """地图定位图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    mid = size // 2
    # 水滴形状：圆形 + 三角形
    r = 12
    draw_circle(draw, mid, mid - 3, r, color)
    # 尖端三角形
    pts = [(mid - r + 2, mid + 2), (mid + r - 2, mid + 2), (mid, size - 6)]
    draw.polygon(pts, fill=color)
    return img


def draw_list_icon(size=64, color='#999999'):
    """列表图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    margin = 14
    h = 5
    gap = 10
    y_start = 18
    for i in range(3):
        y = y_start + i * (h + gap)
        draw_rect(draw, margin, y, size - 2 * margin, h, color)
    return img


def draw_add_icon(size=64, color='#999999'):
    """加号图标（贡献）"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    mid = size // 2
    w = 8
    h_len = 22
    # 横线
    draw_rect(draw, mid - h_len // 2, mid - w // 2, h_len, w, color)
    # 竖线
    draw_rect(draw, mid - w // 2, mid - h_len // 2, w, h_len, color)
    return img


def draw_profile_icon(size=64, color='#999999'):
    """人物图标（个人中心）"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    mid = size // 2
    # 头部（圆）
    head_r = 8
    draw_circle(draw, mid, 20, head_r, color)
    # 身体（半圆）
    body_r = 14
    draw.ellipse([mid - body_r, 30, mid + body_r, 30 + body_r * 2], fill=color)
    return img


def draw_marker_free(size=40):
    """免费球场标记（绿色）"""
    img = Image.new('RGBA', (size, size + 8), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    mid = size // 2
    # 水滴
    r = 10
    color = '#07C160'  # 微信绿
    draw_circle(draw, mid, mid - 2, r, color)
    pts = [(mid - r + 2, mid + 2), (mid + r - 2, mid + 2), (mid, size - 2)]
    draw.polygon(pts, fill=color)
    # 白色对勾
    check_x1, check_y1 = mid - 5, mid - 2
    check_x2, check_y2 = mid - 1, mid + 4
    check_x3, check_y3 = mid + 7, mid - 5
    draw.line([(check_x1, check_y1), (check_x2, check_y2), (check_x3, check_y3)],
              fill='white', width=2)
    return img


def draw_marker_paid(size=40):
    """收费球场标记（橙色）"""
    img = Image.new('RGBA', (size, size + 8), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    mid = size // 2
    r = 10
    color = '#FA9D3B'  # 橙色
    draw_circle(draw, mid, mid - 2, r, color)
    pts = [(mid - r + 2, mid + 2), (mid + r - 2, mid + 2), (mid, size - 2)]
    draw.polygon(pts, fill=color)
    # ¥ 符号（简化圆）
    yuan_x, yuan_y = mid, mid - 1
    draw_circle(draw, yuan_x, yuan_y, 4, 'white')
    # 重置为文字
    dr = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default()
    except:
        font = None
    # 画一个 ¥ 的简化版
    y_width = 1
    draw_rect(draw, yuan_x - 3, yuan_y - 4, y_width, 8, color)
    draw.line([(yuan_x - 3, yuan_y), (yuan_x - 6, yuan_y)], fill=color, width=1)
    draw.line([(yuan_x - 3, yuan_y + 2), (yuan_x - 6, yuan_y + 2)], fill=color, width=1)
    # 画一个小的白色 ¥
    draw.line([(yuan_x - 2, yuan_y - 2), (yuan_x - 2, yuan_y + 2)], fill='white', width=1)
    draw.line([(yuan_x + 1, yuan_y - 2), (yuan_x + 1, yuan_y + 2)], fill='white', width=1)
    draw.line([(yuan_x - 3, yuan_y - 1), (yuan_x + 2, yuan_y + 1)], fill='white', width=1)
    return img


def generate_all():
    print('生成 tabBar 图标...')
    
    # TabBar 图标（选中态绿色，未选中态灰色）
    tabs = {
        'home': ('地图', draw_map_icon),
        'list': ('列表', draw_list_icon),
        'add': ('贡献', draw_add_icon),
        'profile': ('我的', draw_profile_icon),
    }
    
    for name, (label, func) in tabs.items():
        # 未选中（灰色）
        img_gray = func(size=64, color='#999999')
        path_gray = os.path.join(OUTPUT_DIR, f'tab-{name}.png')
        img_gray.save(path_gray)
        print(f'  ✅ {path_gray}')
        
        # 选中（绿色）
        img_green = func(size=64, color='#07C160')
        path_green = os.path.join(OUTPUT_DIR, f'tab-{name}-active.png')
        img_green.save(path_green)
        print(f'  ✅ {path_green}')
    
    # Marker 图标
    print('\n生成 Marker 图标...')
    marker_free = draw_marker_free()
    path_free = os.path.join(OUTPUT_DIR, 'marker-free.png')
    marker_free.save(path_free)
    print(f'  ✅ {path_free}')
    
    marker_paid = draw_marker_paid()
    path_paid = os.path.join(OUTPUT_DIR, 'marker-paid.png')
    marker_paid.save(path_paid)
    print(f'  ✅ {path_paid}')
    
    print('\n所有图标生成完成！')


if __name__ == '__main__':
    generate_all()

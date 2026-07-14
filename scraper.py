#!/usr/bin/env python3
"""
cnsdc.org.cn 体育场馆数据爬取脚本
目标：获取免费/低收费球场数据，存入 JSON 供小程序使用
"""

import requests
import json
import time
import csv
from bs4 import BeautifulSoup

# 场馆类型映射
VENUE_TYPES = {
    '篮球场': 'basketball',
    '足球场': 'football', 
    '羽毛球场': 'badminton',
    '网球场': 'tennis',
    '乒乓球': 'table_tennis',
}

def fetch_venue_list(page=1, venue_type=''):
    """
    爬取场馆列表
    URL: https://cnsdc.org.cn/new_venue_booking.html
    需要分析实际的分页和筛选参数
    """
    url = 'https://cnsdc.org.cn/new_venue_booking.html'
    params = {
        'page': page,
        'qb': 1,  # 可能是场馆类型筛选
    }
    try:
        resp = requests.get(url, params=params, timeout=10, headers={
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        })
        resp.encoding = 'utf-8'
        return resp.text
    except Exception as e:
        print(f'抓取失败: {e}')
        return None

def fetch_venue_detail(venue_id):
    """爬取场馆详情页"""
    url = f'https://cnsdc.org.cn/venue_booking/show-{venue_id}.html'
    try:
        resp = requests.get(url, timeout=10, headers={
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        })
        resp.encoding = 'utf-8'
        return resp.text
    except Exception as e:
        print(f'详情页抓取失败 {venue_id}: {e}')
        return None

def parse_venue_detail(html, venue_id):
    """解析场馆详情页，提取关键信息"""
    soup = BeautifulSoup(html, 'html.parser')
    
    # 场馆名称
    title = soup.find('h1') or soup.find('title')
    name = title.text.strip() if title else f'场馆{venue_id}'
    
    # 尝试提取地址、面积等信息
    # 根据实际页面结构解析
    info = {
        'id': venue_id,
        'name': name,
        'address': '',
        'sports': [],
        'area': '',
        'is_free': None,  # 需要人工验证或补充
        'lat': None,
        'lng': None,
        'source': f'https://cnsdc.org.cn/venue_booking/show-{venue_id}.html',
    }
    
    # 解析页面中的文本信息
    page_text = soup.get_text()
    
    # 提取坐标（如果有）
    import re
    coord_match = re.search(r'(\d+\.\d+).*?(\d+\.\d+)', page_text)
    if coord_match:
        info['lng'] = float(coord_match.group(1))
        info['lat'] = float(coord_match.group(2))
    
    return info

def download_sample_data():
    """
    下载样本数据（手动整理的部分免费球场）
    可以从各地政府数据开放平台获取
    """
    # 样本数据格式
    sample_courts = [
        {
            'name': '人民公园篮球场',
            'type': 'basketball',
            'address': '示例地址',
            'city': '深圳',
            'district': '福田区',
            'is_free': True,
            'open_hours': '6:00-22:00',
            'lat': 22.5431,
            'lng': 114.0579,
        }
    ]
    return sample_courts

def save_to_json(data, filename='courts_data.json'):
    """保存为 JSON"""
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f'已保存 {len(data)} 条数据到 {filename}')

def save_to_csv(data, filename='courts_data.csv'):
    """保存为 CSV"""
    if not data:
        return
    with open(filename, 'w', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
    print(f'已保存 {len(data)} 条数据到 {filename}')

if __name__ == '__main__':
    print('=== 球场数据爬取脚本 ===')
    print('1. 先测试连接 cnsdc.org.cn...')
    
    # 测试抓取一个详情页
    test_html = fetch_venue_detail(301390)
    if test_html:
        print('✅ 可以访问 cnsdc.org.cn')
        info = parse_venue_detail(test_html, 301390)
        print(f'样本场馆: {info["name"]}')
        print('详情页内容预览（前500字符）:')
        print(test_html[:500])
    else:
        print('❌ 无法访问 cnsdc.org.cn，可能需要换数据源')
    
    print('\n2. 建议使用各地政府数据开放平台：')
    print('- 成都: https://www.chengdu.gov.cn/data/...')
    print('- 上海: https://data.sh.gov.cn/')
    print('- 深圳: https://opendata.sz.gov.cn/')
    print('\n3. 或者手动整理你所在城市的免费球场数据（最快）')

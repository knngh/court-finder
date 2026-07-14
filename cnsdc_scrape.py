# cnsdc.org.cn 真实数据抓取管道
# 说明：cnsdc 提供「场馆骨架」(名称/城市/坐标/运动类型)，但页面不含干净的免费/收费字段。
#       免费状态由 UGC + 政府免费开放名单后续补全（见 courts.js / addCourt 云函数）。
# 用法：python3 cnsdc_scrape.py --sport 1 --did 440000 --max 30 --out data/cnsdc_sample.json
#   sportid: 1篮球 2足球 5羽毛球 17网球
#   did: 110000北京 310000上海 440000广东 330000浙江 510000四川 ...
import requests, re, argparse, json, time

BASE = 'https://cnsdc.org.cn/new_venue_booking.html'
SPORT_NAME = {'1': '篮球', '2': '足球', '5': '羽毛球', '17': '网球'}
DID_CITY = {'110000': '北京', '310000': '上海', '440000': '广东',
            '330000': '浙江', '510000': '四川', '320000': '江苏', '420000': '湖北'}


def list_page(sport, did, page):
    params = {'sportid': sport, 'did': did, 'isyd': 0, 'searchName': '', 'page': page}
    r = requests.get(BASE, params=params, timeout=15,
                     headers={'User-Agent': 'Mozilla/5.0'})
    # 列表项结构：<a href='/venue_booking/show-ID.html'>...<span class="tit_shop">名称</span>
    blocks = re.findall(r"<a href='/venue_booking/show-(\d+)\.html'.*?<span class=\"tit_shop\">(.*?)</span>",
                        r.text, re.S)
    out = []
    for vid, raw in blocks:
        name = re.sub(r'<[^>]+>', '', raw).strip()
        if name and len(name) <= 40:
            out.append((vid, name))
    return out


def detail_coords(vid):
    try:
        r = requests.get(f'https://cnsdc.org.cn/venue_booking/show-{vid}.html',
                         timeout=12, headers={'User-Agent': 'Mozilla/5.0'})
        m = re.findall(r'(?:lng|lon|longitude|lat|latitude)["\s:=]+([0-9.]{6,})', r.text, re.I)
        nums = re.findall(r'[0-9]{2,3}\.[0-9]{4,}', r.text)
        # 简单取两个疑似经纬度的数
        coords = [float(x) for x in nums if 20 < float(x) < 140][:2]
        return coords[1], coords[0] if len(coords) == 2 else (None, None)
    except Exception:
        return None, None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sport', default='1')
    ap.add_argument('--did', default='440000')
    ap.add_argument('--max', type=int, default=30)
    ap.add_argument('--out', default='data/cnsdc_sample.json')
    a = ap.parse_args()

    results = []
    seen = set()
    page = 1
    while len(results) < a.max and page <= 200:
        items = list_page(a.sport, a.did, page)
        if not items:
            break
        for vid, name in items:
            if vid in seen:
                continue
            seen.add(vid)
            lat, lng = detail_coords(vid)
            results.append({
                'id': 'cnsdc_' + vid,
                'name': name,
                'type': {'1': 'basketball', '2': 'football', '5': 'badminton', '17': 'tennis'}[a.sport],
                'typeName': SPORT_NAME.get(a.sport, '其他'),
                'city': DID_CITY.get(a.did, a.did),
                'lat': lat, 'lng': lng,
                'free': None,  # cnsdc 未提供，留空待 UGC/政府名单补全
                'status': 'open',
                'source': 'cnsdc',
                'address': '', 'district': '', 'hours': '', 'rating': 0,
                'tags': [], 'review': '', 'images': [], 'indoor': False, 'hasLight': False
            })
            if len(results) >= a.max:
                break
        page += 1
        time.sleep(0.3)

    json.dump(results, open(a.out, 'w'), ensure_ascii=False, indent=2)
    print(f'抓取 {len(results)} 条 → {a.out}（城市={DID_CITY.get(a.did,a.did)} 运动={SPORT_NAME.get(a.sport)}）')


if __name__ == '__main__':
    main()

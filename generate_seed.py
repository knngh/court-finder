# 由 curated courts_data.json 生成云数据库 seed（幂等 _id）
import json

src = '/Users/zhugehao/WorkBuddy/2026-07-01-12-56-19/court_finder/data/courts_data.json'
out = '/Users/zhugehao/WorkBuddy/2026-07-01-12-56-19/court_finder/cloudfunctions/initData/seed.json'

data = json.load(open(src))
seed = []
for c in data:
    seed.append({
        '_id': 'seed_' + str(c['id']),
        'name': c['name'],
        'type': c['type'],
        'typeName': c.get('typeName', c['type']),
        'lat': c['lat'], 'lng': c['lng'],
        'free': c['free'],
        'price': c.get('price', '免费' if c['free'] else '收费'),
        'feeDesc': c.get('feeDesc', c.get('price', '')),
        'rating': c.get('rating', 0),
        'address': c.get('address', ''),
        'city': c.get('city', ''),
        'district': c.get('district', ''),
        'hours': c.get('hours', '未知'),
        'review': c.get('review', ''),
        'tags': c.get('tags', []),
        'status': c.get('status', 'open'),
        'indoor': c.get('indoor', False),
        'hasLight': c.get('hasLight', False),
        'images': c.get('images', []),
        'source': 'seed'
    })

json.dump(seed, open(out, 'w'), ensure_ascii=False, indent=2)
print(f'seed 生成完成：{len(seed)} 条 → {out}')

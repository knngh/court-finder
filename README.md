# 球场助手（免费球场寻找小程序）

参考「公共厕所寻找小助手」的产品思路，做的一个**免费/低价球场地图 + UGC 众包**微信小程序。
核心逻辑：LBS 定位 → 地图展示附近球场 → 免费/收费筛选 → 用户贡献新球场。

> 市场判断：运动球场是「高频刚需 + 强社区粘性」，且「专注免费球场」几乎无直接竞品（现有产品全部聚焦付费预约）。

---

## 功能

| 页面 | 功能 |
|------|------|
| 🗺️ 首页 | 全屏地图 + 底部抽屉列表；免费/全部切换、运动类型筛选、城市筛选、搜索、距离排序、标记聚合、跟手抽屉 |
| 📋 列表页 | 全量搜索 + 距离/评分/免费优先排序 |
| 📍 详情页 | 地图 + banner 图 + 费用/时间/标签 + 一键导航 + 收藏/打卡/纠错/评价 |
| ➕ 贡献页 | 完整表单 + 地图选点 + 标签选择，提交走内容安全审核 |
| 👤 个人中心 | 真实贡献/收藏/打卡统计 + 成就系统 |
| 🔒 隐私页 | 隐私保护指引，首次启动弹窗授权 |

---

## 目录结构

```
court_finder/
├── miniprogram/                 # 微信小程序前端（微信开发者工具导入此目录）
│   ├── app.js / app.json / app.wxss
│   ├── components/court-card/   # 球场卡片公共组件
│   ├── pages/                   # index/detail/list/contribute/profile/privacy
│   ├── utils/                   # courts.js(数据层) storage.js(本地) user.js(登录)
│   └── images/                  # tab/marker/banner 图标
├── cloudfunctions/              # 微信云开发后端（Node.js）
│   ├── queryCourts/             # 球场查询（数据主入口）
│   ├── addCourt/                # UGC 提交 + 文本/图片内容安全审核
│   ├── getMapKey/               # 安全下发地图 Key（避免前端暴露）
│   ├── getOpenId/               # 获取 openid
│   └── initData/                # 批量导入 seed 数据（含 seed.json）
├── data/                        # courts_data.json(种子) cnsdc_sample.json(真实抓取样例)
├── scraper.py / scraper_v2.py   # 早期抓取脚本
├── cnsdc_scrape.py              # cnsdc.org.cn 真实数据管道（列表分页+详情坐标）
└── generate_*.py                # seed / 图标 / banner 生成脚本
```

---

## 本地运行（无需后端）

1. 下载微信开发者工具，导入 `miniprogram/` 目录
2. AppID 选「测试号」
3. 地图 Key 已配置（见 `app.js`），可直接预览
4. 数据走 `utils/courts.js` 内置 36 条种子（深圳/广州/北京/上海/杭州/成都）

---

## 接入真实数据（cnsdc.org.cn）

`cnsdc_scrape.py` 已验证可抓取真实场馆（名称/城市/经纬度），但页面**不含免费/收费字段**，
因此采用「cnsdc 提供场馆骨架 + UGC + 政府免费开放名单补全免费状态」的混合策略：

```bash
# 抓取某城市某运动（sportid: 1篮球 2足球 5羽毛球 17网球；did: 440000广东 110000北京 ...）
python3 cnsdc_scrape.py --sport 1 --did 440000 --max 200 --out data/cnsdc_guangdong.json
```

抓取结果可合并进 `cloudfunctions/initData/seed.json` 后通过 `initData` 云函数导入云数据库。

---

## 上线步骤

详见 [DEPLOY.md](./DEPLOY.md)。

## License

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

本项目采用 [AGPL-3.0](./LICENSE) 许可协议开源。基于本项目的修改版本及通过网络提供服务的衍生服务，须以相同协议开源。


# 球场助手 · 部署与上线指南

## 一、微信云开发后端

### 1. 创建云环境
- 微信开发者工具 → 云开发 → 开通 → 新建环境（记下**环境 ID**）
- 在 `miniprogram/app.js` 把 `env: 'YOUR_CLOUD_ENV_ID'` 改为你的环境 ID

### 2. 部署云函数
右键 `cloudfunctions/queryCourts`、`addCourt`、`reportCourtStatus`、`getMapKey`、`getOpenId`、`initData`
分别「上传并部署：云端安装依赖」。

### 3. 配置云函数环境变量
- 控制台 → 云函数 `queryCourts`、`initData` → 配置 → 环境变量 → 新增 `ADMIN_OPENIDS=管理员openid1,管理员openid2`
- `ADMIN_OPENIDS` 用于查看待审核球场与执行初始化导入；未配置时普通用户无法读取 `pending` 数据，也无法调用 `initData`
- 控制台 → 云函数 `getMapKey` → 配置 → 环境变量 → 新增 `MAP_KEY=你的腾讯地图Key`

### 4. 创建云数据库集合
控制台 → 数据库 → 新建集合：
- `courts`：球场主数据与当前实时场况摘要
- `court_status_reports`：用户现场场况上报流水

建议索引：
- `courts`：`status`、`type`、`city`
- `court_status_reports`：`courtId + createdBy + createTime`（用于同一用户同一球场 5 分钟限频）

### 5. 导入种子数据
- 方式 A：在 `cloudfunctions/initData/` 放入 `seed.json`（已生成 36 条），调用 `initData`
- 方式 B：管理员调用 `wx.cloud.callFunction({ name: 'initData', data: { courts: [...] } })`
- 字段：`_id, name, type, lat, lng, free, price, feeDesc, rating, address, city, district, hours, review, tags, status, liveStatus, crowdLevel, lightsOn, verifiedAt, verificationCount, indoor, hasLight, images, source`

### 6. 配置地图 Key 代理（A2 安全）
- 前端不再硬编码 Key；如需前端直连，仍保留 `app.js` 的 Key 作为兜底
- 腾讯地图 Key 申请：https://lbs.qq.com （勾选「微信小程序」并填 AppID）

---

## 二、合规项（上线前必做）

### A3 内容安全（已内置）
- `addCourt` 云函数对文本走 `msgSecCheck`、图片走 `imgSecCheck`，不通过直接拒绝
- 审核通过前 `status='pending'`，`queryCourts` 默认不返回（前端 `queryCourts` 也已过滤）
- `queryCourts` 只有 `ADMIN_OPENIDS` 中的管理员可通过 `includePending` 查看待审核数据
- `reportCourtStatus` 只接受 `liveStatus/crowdLevel/lightsOn/userLocation`，必须授权定位并通过 800m 距离校验；openid、时间与统计字段由云端生成

### A4 隐私合规
- `pages/privacy/privacy` 为隐私保护指引页
- 首页首次启动弹窗（`showPrivacy`），同意前不提供位置能力
- **微信公众平台 → 设置 → 服务内容声明/用户隐私保护指引**：填入本小程序隐私指引
- `app.json` 已声明 `requiredPrivateInfos: getLocation, chooseLocation` 与 `scope.userLocation` 描述

### A5 服务器域名白名单
- 若走云开发（`wx.cloud.callFunction`），**无需**配置 request 合法域名
- 若自建 HTTPS 后端，需在 公众平台 → 开发 → 开发设置 → 服务器域名 → request 合法域名 加入你的域名

### A6 登录与跨设备
- `utils/user.js`：`wx.login` → `getOpenId` 云函数换取 openid，本地匿名兜底
- UGC `createdBy` 记录 openid，便于审核与去重

---

## 三、类目与资质（A8）

| 项目 | 说明 |
|------|------|
| 小程序类目 | 建议选「工具-查询」或「体育-运动场馆」 |
| 地图功能 | 使用腾讯位置服务，需在小程序后台绑定 Key 与 AppID |
| UGC 类目资质 | 含用户发布内容，部分类目需《增值电信业务经营许可证》 |
| 规避建议 | 初期以「工具类（查询）」上线，UGC 经内容安全审核 + 人工复核后再放宽 |

---

## 四、真机测试清单

- [ ] 定位授权正常，拒绝后引导去设置
- [ ] 地图标记聚合在低缩放级别正常
- [ ] 免费/收费筛选、运动类型、城市筛选均生效
- [ ] 贡献页地图选点 → 提交 → 首页刷新出现新球场
- [ ] 详情页导航跳转微信地图正常
- [ ] 详情页「现场场况」可提交，提交后状态、新鲜度与核验次数刷新
- [ ] 授权定位后，距球场 800m 外提交现场场况会被云函数拒绝
- [ ] 收藏/打卡/评价本地持久化（删除重进仍在）
- [ ] 隐私弹窗首次出现，同意后不再弹
- [ ] 分享卡片带球场图
- [ ] 云模式下数据来自云端（改云数据库后小程序实时刷新）

---

## 五、提交审核注意事项

1. 准备好隐私保护指引与类目资质
2. 截图与功能演示视频（重点展示地图、筛选、UGC 提交）
3. 备注说明数据来源（cnsdc + 政府开放数据 + UGC）与内容安全机制
4. 首次提交建议走「工具类」，降低资质门槛

// utils/courts.js - 球场数据层（统一入口）
// 所有筛选、排序、距离计算在此一层完成

const storage = require('./storage.js')
const courtStatus = require('./courtStatus.js')

// ===== 完整球场数据 =====
const ALL_COURTS = [
  // ==================== 深圳 ====================
  { id: '1', name: '深圳中心公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5490, lng: 114.0780, free: true, price: '免费', feeDesc: '免费',
    rating: 4.5, address: '福田区华富路中心公园内', city: '深圳', district: '福田区',
    hours: '全天开放', review: '市中心免费球场，工作日白天人少',
    tags: ['灯光', '塑胶地面', '有围网', '免费'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '2', name: '莲花山公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5530, lng: 114.0580, free: true, price: '免费', feeDesc: '免费',
    rating: 4.7, address: '福田区红荔路6030号莲花山公园', city: '深圳', district: '福田区',
    hours: '6:00-22:00', review: '莲花山脚下，打完球还可以爬山',
    tags: ['公园内', '灯光', '塑胶地面'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '3', name: '笔架山公园足球场', type: 'football', typeName: '足球',
    lat: 22.5680, lng: 114.0840, free: true, price: '免费（需预约）', feeDesc: '免费（需预约）',
    rating: 4.3, address: '福田区梅岗路笔架山公园', city: '深圳', district: '福田区',
    hours: '8:00-18:00', review: '天然草坪，环境好，需要提前预约',
    tags: ['公园内', '天然草坪', '需预约'], status: 'open',
    indoor: false, hasLight: false, images: [] },
  { id: '4', name: '深圳体育馆室外篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5490, lng: 114.0900, free: false, price: '¥10/人/次', feeDesc: '10元/人/次',
    rating: 4.4, address: '福田区笋岗西路深圳体育馆', city: '深圳', district: '福田区',
    hours: '9:00-21:00', review: '标准室外场地，性价比高',
    tags: ['标准场地', '灯光', '有停车位'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '5', name: '深圳湾体育中心室外篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5180, lng: 113.9500, free: false, price: '¥20/人/次', feeDesc: '20元/人/次',
    rating: 4.6, address: '南山区滨海大道3001号', city: '深圳', district: '南山区',
    hours: '8:00-22:00', review: '春茧旁边，场地条件一流',
    tags: ['标准场地', '灯光', '停车方便'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '6', name: '大沙河公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5430, lng: 113.9650, free: true, price: '免费', feeDesc: '免费',
    rating: 4.2, address: '南山区北环大道8228号大沙河公园', city: '深圳', district: '南山区',
    hours: '6:00-22:00', review: '公园免费球场，傍晚较多人',
    tags: ['公园内', '免费', '水泥地面'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '7', name: '深圳大学城体育中心羽毛球场', type: 'badminton', typeName: '羽毛球',
    lat: 22.5950, lng: 113.9750, free: false, price: '¥30/小时', feeDesc: '30元/小时',
    rating: 4.5, address: '南山区丽水路大学城体育中心', city: '深圳', district: '南山区',
    hours: '9:00-21:00', review: '室内场地，需要提前预订',
    tags: ['室内', '标准场地', '有淋浴'], status: 'open',
    indoor: true, hasLight: true, images: [] },
  { id: '8', name: '南山文体中心羽毛球场', type: 'badminton', typeName: '羽毛球',
    lat: 22.5330, lng: 113.9240, free: false, price: '¥40/小时', feeDesc: '40元/小时',
    rating: 4.6, address: '南山区南山大道南头街62号', city: '深圳', district: '南山区',
    hours: '9:00-22:00', review: '设施齐全，交通便利',
    tags: ['室内', '空调', '淋浴'], status: 'open',
    indoor: true, hasLight: true, images: [] },
  { id: '9', name: '东湖公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5650, lng: 114.1450, free: true, price: '免费', feeDesc: '免费',
    rating: 4.3, address: '罗湖区爱国路东湖公园', city: '深圳', district: '罗湖区',
    hours: '6:00-22:00', review: '公园内环境好，免费球场',
    tags: ['公园内', '免费', '塑胶地面'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '10', name: '洪湖公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5700, lng: 114.1170, free: true, price: '免费', feeDesc: '免费',
    rating: 4.1, address: '罗湖区文锦北路洪湖公园', city: '深圳', district: '罗湖区',
    hours: '6:00-21:00', review: '适合晨练打球',
    tags: ['公园内', '免费', '水泥地面'], status: 'open',
    indoor: false, hasLight: false, images: [] },
  { id: '11', name: '宝安公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.5800, lng: 113.8900, free: true, price: '免费', feeDesc: '免费',
    rating: 4.0, address: '宝安区公园路宝安公园', city: '深圳', district: '宝安区',
    hours: '6:00-22:00', review: '宝安片区不错的免费球场',
    tags: ['公园内', '免费'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '12', name: '宝安体育中心室外足球场', type: 'football', typeName: '足球',
    lat: 22.5580, lng: 113.8720, free: false, price: '¥200/场/2小时', feeDesc: '200元/场/2小时',
    rating: 4.5, address: '宝安区裕安一路宝安体育中心', city: '深圳', district: '宝安区',
    hours: '9:00-22:00', review: '标准11人制场地，需提前预约',
    tags: ['标准场地', '灯光', '看台'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '13', name: '龙城公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.7200, lng: 114.2400, free: true, price: '免费', feeDesc: '免费',
    rating: 4.4, address: '龙岗区龙翔大道龙城公园', city: '深圳', district: '龙岗区',
    hours: '6:00-22:00', review: '龙岗最好的免费篮球场之一',
    tags: ['公园内', '免费', '塑胶地面'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '14', name: '大运中心篮球公园', type: 'basketball', typeName: '篮球',
    lat: 22.6960, lng: 114.2130, free: false, price: '¥15/人/次', feeDesc: '15元/人/次',
    rating: 4.7, address: '龙岗区龙翔大道深圳大运中心', city: '深圳', district: '龙岗区',
    hours: '9:00-21:00', review: '设施一流，大运会场馆改的',
    tags: ['标准场地', '灯光', '免费停车'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '15', name: '龙华文化广场篮球场', type: 'basketball', typeName: '篮球',
    lat: 22.6570, lng: 114.0350, free: true, price: '免费', feeDesc: '免费',
    rating: 4.2, address: '龙华区东环二路龙华文化广场', city: '深圳', district: '龙华区',
    hours: '6:00-22:00', review: '龙华区中心，交通方便',
    tags: ['免费', '灯光', '交通便利'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '16', name: '观澜湖生态体育园网球场', type: 'tennis', typeName: '网球',
    lat: 22.7200, lng: 114.0850, free: false, price: '¥50/小时', feeDesc: '50元/小时',
    rating: 4.4, address: '龙华区观澜高尔夫大道1号', city: '深圳', district: '龙华区',
    hours: '9:00-21:00', review: '环境优美，适合休闲运动',
    tags: ['标准场地', '环境好', '停车方便'], status: 'open',
    indoor: false, hasLight: true, images: [] },

  // ==================== 广州 ====================
  { id: '17', name: '天河体育中心篮球场', type: 'basketball', typeName: '篮球',
    lat: 23.1320, lng: 113.3230, free: false, price: '¥10/人/次', feeDesc: '10元/人/次',
    rating: 4.5, address: '天河区天河路299号', city: '广州', district: '天河区',
    hours: '8:00-21:00', review: '广州市中心最方便的球场',
    tags: ['交通便利', '灯光', '人流量大'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '18', name: '越秀公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 23.1400, lng: 113.2680, free: true, price: '免费', feeDesc: '免费',
    rating: 4.4, address: '越秀区解放北路越秀公园', city: '广州', district: '越秀区',
    hours: '6:00-22:00', review: '老城区免费球场，环境优美',
    tags: ['公园内', '免费', '灯光'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '19', name: '广州体育馆羽毛球场', type: 'badminton', typeName: '羽毛球',
    lat: 23.1900, lng: 113.2700, free: false, price: '¥50/小时', feeDesc: '50元/小时',
    rating: 4.6, address: '白云区白云大道南783号', city: '广州', district: '白云区',
    hours: '9:00-22:00', review: '专业级别场馆，设施齐全',
    tags: ['室内', '专业场馆', '有培训'], status: 'open',
    indoor: true, hasLight: true, images: [] },
  { id: '20', name: '花城广场五人足球场', type: 'football', typeName: '足球',
    lat: 23.1190, lng: 113.3240, free: true, price: '免费（需预约）', feeDesc: '免费（需预约）',
    rating: 4.7, address: '天河区花城广场内', city: '广州', district: '天河区',
    hours: '8:00-18:00', review: 'CBD里的免费足球场，超赞！需抢号',
    tags: ['CBD', '免费', '需预约', '五人制'], status: 'busy',
    indoor: false, hasLight: false, images: [] },

  // ==================== 北京 ====================
  { id: '21', name: '奥林匹克森林公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 40.0200, lng: 116.3920, free: true, price: '免费', feeDesc: '免费',
    rating: 4.6, address: '朝阳区科荟路奥林匹克森林公园', city: '北京', district: '朝阳区',
    hours: '6:00-20:00', review: '奥森公园内，运动环境极佳',
    tags: ['公园内', '免费', '塑胶地面'], status: 'open',
    indoor: false, hasLight: false, images: [] },
  { id: '22', name: '朝阳公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 39.9390, lng: 116.4780, free: true, price: '免费', feeDesc: '免费',
    rating: 4.4, address: '朝阳区朝阳公园南路1号', city: '北京', district: '朝阳区',
    hours: '6:00-21:00', review: '朝阳公园免费球场，人多但氛围好',
    tags: ['公园内', '免费', '灯光'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '23', name: '东单体育中心篮球场', type: 'basketball', typeName: '篮球',
    lat: 39.9140, lng: 116.4240, free: true, price: '免费（分时段）', feeDesc: '免费（分时段）',
    rating: 4.8, address: '东城区崇文门内大街108号', city: '北京', district: '东城区',
    hours: '8:00-20:00', review: '北京最有名的街球场，周末全是人',
    tags: ['知名球场', '免费', '街球文化'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '24', name: '地坛体育场足球场', type: 'football', typeName: '足球',
    lat: 39.9520, lng: 116.4170, free: false, price: '¥300/场/2小时', feeDesc: '300元/场/2小时',
    rating: 4.3, address: '东城区安定门外大街168号', city: '北京', district: '东城区',
    hours: '9:00-21:00', review: '标准场地，适合约战',
    tags: ['标准场地', '灯光', '看台'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '25', name: '国家网球中心室外场', type: 'tennis', typeName: '网球',
    lat: 40.0040, lng: 116.3900, free: false, price: '¥60/小时', feeDesc: '60元/小时',
    rating: 4.7, address: '朝阳区林萃路国家网球中心', city: '北京', district: '朝阳区',
    hours: '8:00-22:00', review: '专业级别，中网比赛场地',
    tags: ['专业场馆', '灯光', '停车方便'], status: 'open',
    indoor: false, hasLight: true, images: [] },

  // ==================== 上海 ====================
  { id: '26', name: '徐家汇公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 31.1980, lng: 121.4380, free: true, price: '免费', feeDesc: '免费',
    rating: 4.5, address: '徐汇区肇嘉浜路889号', city: '上海', district: '徐汇区',
    hours: '6:00-21:00', review: '市中心免费球场，位置绝佳',
    tags: ['市中心', '免费', '交通便利'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '27', name: '世纪公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 31.2130, lng: 121.5470, free: true, price: '免费', feeDesc: '免费',
    rating: 4.3, address: '浦东新区锦绣路1001号', city: '上海', district: '浦东新区',
    hours: '6:00-20:00', review: '浦东最大公园内的免费球场',
    tags: ['公园内', '免费', '塑胶地面'], status: 'open',
    indoor: false, hasLight: false, images: [] },
  { id: '28', name: '虹口足球场室外篮球场', type: 'basketball', typeName: '篮球',
    lat: 31.2710, lng: 121.4790, free: true, price: '免费', feeDesc: '免费',
    rating: 4.2, address: '虹口区东江湾路444号', city: '上海', district: '虹口区',
    hours: '8:00-20:00', review: '虹口足球场旁，足球+篮球一站搞定',
    tags: ['免费', '灯光', '地标旁'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '29', name: '上海体育场羽毛球馆', type: 'badminton', typeName: '羽毛球',
    lat: 31.1830, lng: 121.4380, free: false, price: '¥60/小时', feeDesc: '60元/小时',
    rating: 4.7, address: '徐汇区天钥桥路666号', city: '上海', district: '徐汇区',
    hours: '9:00-22:00', review: '八万人体育场内，专业级',
    tags: ['室内', '专业场馆', '空调'], status: 'open',
    indoor: true, hasLight: true, images: [] },
  { id: '30', name: '浦东足球场室外五人制', type: 'football', typeName: '足球',
    lat: 31.2340, lng: 121.5550, free: false, price: '¥150/场/小时', feeDesc: '150元/场/小时',
    rating: 4.6, address: '浦东新区金湘路1288号', city: '上海', district: '浦东新区',
    hours: '9:00-21:00', review: '新建场地，条件好',
    tags: ['五人制', '灯光', '新建'], status: 'open',
    indoor: false, hasLight: true, images: [] },

  // ==================== 杭州 ====================
  { id: '31', name: '西湖文化广场篮球场', type: 'basketball', typeName: '篮球',
    lat: 30.2810, lng: 120.1670, free: true, price: '免费', feeDesc: '免费',
    rating: 4.5, address: '拱墅区西湖文化广场', city: '杭州', district: '拱墅区',
    hours: '6:00-21:00', review: '市中心免费球场，打完球逛西湖',
    tags: ['市中心', '免费', '灯光'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '32', name: '黄龙体育中心室外篮球场', type: 'basketball', typeName: '篮球',
    lat: 30.2710, lng: 120.1310, free: true, price: '免费（部分时段）', feeDesc: '免费（部分时段）',
    rating: 4.6, address: '西湖区黄龙路1号', city: '杭州', district: '西湖区',
    hours: '8:00-20:00', review: '黄龙体育中心配套设施，周末免费',
    tags: ['地标', '免费', '标准场地'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '33', name: '杭州体育馆羽毛球场', type: 'badminton', typeName: '羽毛球',
    lat: 30.2840, lng: 120.1690, free: false, price: '¥40/小时', feeDesc: '40元/小时',
    rating: 4.4, address: '拱墅区体育场路169号', city: '杭州', district: '拱墅区',
    hours: '9:00-21:00', review: '市区方便，设施不错',
    tags: ['室内', '交通便利'], status: 'open',
    indoor: true, hasLight: true, images: [] },

  // ==================== 成都 ====================
  { id: '34', name: '锦城湖公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 30.5750, lng: 104.0540, free: true, price: '免费', feeDesc: '免费',
    rating: 4.4, address: '武侯区锦城大道锦城湖公园', city: '成都', district: '武侯区',
    hours: '6:00-22:00', review: '锦城湖旁，环境超好！',
    tags: ['公园内', '免费', '湖景'], status: 'open',
    indoor: false, hasLight: true, images: [] },
  { id: '35', name: '东湖公园篮球场', type: 'basketball', typeName: '篮球',
    lat: 30.6320, lng: 104.1000, free: true, price: '免费', feeDesc: '免费',
    rating: 4.2, address: '锦江区二环路东五段东湖公园', city: '成都', district: '锦江区',
    hours: '全天开放', review: '全天开放，随时可以来',
    tags: ['公园内', '免费', '全天开放'], status: 'open',
    indoor: false, hasLight: false, images: [] },
  { id: '36', name: '成都体育中心篮球场', type: 'basketball', typeName: '篮球',
    lat: 30.6600, lng: 104.0670, free: false, price: '¥10/人/次', feeDesc: '10元/人/次',
    rating: 4.3, address: '青羊区人民中路一段11号', city: '成都', district: '青羊区',
    hours: '9:00-21:00', review: '市中心老牌球场',
    tags: ['市中心', '灯光'], status: 'open',
    indoor: false, hasLight: true, images: [] },
];

// ===== 加载持久化的 UGC 球场 =====
const _ugcCourts = storage.getUGCCourts()
if (_ugcCourts.length > 0) {
  _ugcCourts.forEach(c => ALL_COURTS.unshift(c))
}

// ===== 工具函数 =====
function calcDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(km) {
  const meters = km * 1000;
  if (meters < 1000) return Math.round(meters) + 'm';
  return km.toFixed(1) + 'km';
}

// ===== 统一查询入口 =====
/**
 * @param {Object} filters
 *   lat, lng        - 用户位置（传了就计算距离+按距离排序）
 *   radius          - 半径 km（默认 9999 全量）
 *   freeOnly        - 只免费
 *   sport           - 运动类型
 *   city            - 城市
 *   keyword         - 搜索关键词
 *   sortMode        - 'distance' | 'rating' | 'free_first'
 */
function queryCourts(filters = {}) {
  let result = [...ALL_COURTS];

  // 筛选
  if (filters.freeOnly) result = result.filter(c => c.free);
  // 合规：默认不展示待审核(pending)的 UGC 球场
  if (!filters.includePending) result = result.filter(c => c.status !== 'pending');
  if (filters.sport) result = result.filter(c => c.type === filters.sport);
  if (filters.city && filters.city !== '全部') result = result.filter(c => c.city === filters.city);
  if (filters.keyword) {
    const kw = filters.keyword.toLowerCase();
    result = result.filter(c =>
      c.name.toLowerCase().includes(kw) ||
      c.address.toLowerCase().includes(kw) ||
      (c.district || '').toLowerCase().includes(kw) ||
      c.city.toLowerCase().includes(kw)
    );
  }

  // 计算距离
  if (filters.lat != null && filters.lng != null) {
    const radius = filters.radius || 9999;
    result = result.map(c => {
      const dist = calcDistance(filters.lat, filters.lng, c.lat, c.lng);
      return { ...c, distance: dist, distanceText: formatDistance(dist) };
    }).filter(c => c.distance <= radius);
  }

  // 排序
  const sortMode = filters.sortMode || 'distance';
  if (sortMode === 'free_first') {
    result.sort((a, b) => {
      if (a.free !== b.free) return a.free ? -1 : 1;
      return (a.distance || 999) - (b.distance || 999);
    });
  } else if (sortMode === 'rating') {
    result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else {
    // distance (default)
    result.sort((a, b) => (a.distance || 999) - (b.distance || 999));
  }

  return result;
}

/** 根据 ID 获取球场详情 */
function getCourtById(id) {
  return ALL_COURTS.find(c => String(c.id) === String(id)) || null;
}

/** 添加新球场（UGC），同时持久化到 Storage */
function addCourt(court) {
  const newCourt = {
    ...court,
    id: 'ugc_' + Date.now(),
    rating: 5.0,
    status: 'pending',
    tags: court.tags || [],
    images: court.images || []
  };
  ALL_COURTS.unshift(newCourt);
  storage.addUGCCourt(newCourt);
  return newCourt;
}

/** 获取所有城市 */
function getCities() {
  return [...new Set(ALL_COURTS.map(c => c.city))].sort();
}

/** 获取运动类型列表 */
function getSportTypes() {
  return [
    { key: 'basketball', name: '篮球', iconClass: 'basketball', iconLetter: '篮' },
    { key: 'football', name: '足球', iconClass: 'football', iconLetter: '足' },
    { key: 'badminton', name: '羽毛球', iconClass: 'badminton', iconLetter: '羽' },
    { key: 'tennis', name: '网球', iconClass: 'tennis', iconLetter: '网' },
  ];
}

/** 根据运动类型 key 获取图标信息 */
function getSportIcon(type) {
  const map = {
    basketball: { cls: 'basketball', letter: '篮' },
    football:   { cls: 'football', letter: '足' },
    badminton:  { cls: 'badminton', letter: '羽' },
    tennis:     { cls: 'tennis', letter: '网' },
  };
  return map[type] || { cls: 'other', letter: '球' };
}

/** 获取地图 Marker 图标路径 */
function getMarkerPath(type, free) {
  const sportMarkers = {
    basketball: '/images/marker-basketball.png',
    football:   '/images/marker-football.png',
    badminton:  '/images/marker-badminton.png',
    tennis:     '/images/marker-tennis.png',
  };
  return sportMarkers[type] || (free ? '/images/marker-free.png' : '/images/marker-paid.png');
}

/** 获取球场展示图（优先真实图，否则按免费/收费返回占位 banner） */
function getCourtImage(court) {
  if (court && court.images && court.images.length > 0) return court.images[0];
  if (court && court.free) return '/images/court-banner-free.png';
  return '/images/court-banner-paid.png';
}

/** 数据统计 */
function getStats() {
  const total = ALL_COURTS.length;
  const freeCount = ALL_COURTS.filter(c => c.free).length;
  const cityCount = new Set(ALL_COURTS.map(c => c.city)).size;
  const sportCount = new Set(ALL_COURTS.map(c => c.type)).size;
  return { total, freeCount, paidCount: total - freeCount, cityCount, sportCount };
}

module.exports = {
  queryCourts,
  getCourtById,
  addCourt,
  getCities,
  getSportTypes,
  getSportIcon,
  getMarkerPath,
  getStats,
  calcDistance,
  formatDistance,
  getCourtImage,
  syncReportCourtStatus,
  updateCourtStatusLocal,
  ALL_COURTS,
  // 云开发适配
  setCloudEnabled,
  getCloudEnabled,
  refreshFromCloud,
  syncAddCourt
};

// ===== 云开发适配（可选）=====
// 未配置云环境时，全部走本地 ALL_COURTS；配置后由云端数据覆盖。
let _cloudEnabled = false;
function setCloudEnabled(v) { _cloudEnabled = v; }
function getCloudEnabled() { return _cloudEnabled; }

// 将云端文档规整为本地字段
function _normalize(c) {
  return {
    id: c._id || c.id,
    name: c.name, type: c.type, typeName: c.typeName || c.type,
    lat: c.lat, lng: c.lng,
    free: c.free, price: c.price || (c.free ? '免费' : '收费'),
    feeDesc: c.feeDesc || c.price || '',
    rating: c.rating || 0,
    address: c.address || '', city: c.city || '', district: c.district || '',
    hours: c.hours || '未知', review: c.review || '',
    tags: c.tags || [], status: c.status || 'open',
    liveStatus: c.liveStatus || 'unknown',
    crowdLevel: c.crowdLevel || 'unknown',
    lightsOn: typeof c.lightsOn === 'boolean' ? c.lightsOn : null,
    verifiedAt: c.verifiedAt || '',
    verificationCount: Number(c.verificationCount) || 0,
    indoor: !!c.indoor, hasLight: !!c.hasLight,
    images: c.images || [], source: c.source || 'cloud'
  };
}

/** 异步从云端拉取已审核球场，覆盖本地缓存。返回是否成功。 */
async function refreshFromCloud() {
  if (!_cloudEnabled || typeof wx === 'undefined' || !wx.cloud) return false;
  try {
    const res = await wx.cloud.callFunction({
      name: 'queryCourts',
      data: { pageSize: 1000, includePending: false }
    });
    if (res.result && res.result.code === 0 && Array.isArray(res.result.list)) {
      ALL_COURTS.length = 0;
      res.result.list.forEach(c => ALL_COURTS.push(_normalize(c)));
      return true;
    }
  } catch (e) {
    console.warn('[courts] 云端拉取失败，继续使用本地数据', e);
  }
  return false;
}

/** UGC 提交：云端模式调用 addCourt 云函数，否则走本地 + Storage。 */
async function syncAddCourt(court) {
  if (_cloudEnabled && typeof wx !== 'undefined' && wx.cloud) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'addCourt',
        data: { court }
      });
      // 无论审核是否通过，先乐观插入本地并持久化，待刷新后由云端数据校准
      const inserted = addCourt(court);
      return { ...res.result, local: inserted };
    } catch (e) {
      console.warn('[courts] 云端提交失败，仅存本地', e);
      return { code: -1, local: addCourt(court) };
    }
  }
  return { code: 0, local: addCourt(court) };
}

function updateCourtStatusLocal(courtId, status) {
  const court = ALL_COURTS.find(c => String(c.id) === String(courtId))
  if (!court || !status) return null

  const liveStatus = courtStatus.VALID_LIVE_STATUSES.includes(status.liveStatus)
    ? status.liveStatus
    : 'unknown'
  const crowdLevel = courtStatus.VALID_CROWD_LEVELS.includes(status.crowdLevel)
    ? status.crowdLevel
    : 'unknown'
  const lightsOn = typeof status.lightsOn === 'boolean' ? status.lightsOn : null
  const nextCount = Number(status.verificationCount) ||
    ((Number(court.verificationCount) || 0) + 1)

  Object.assign(court, {
    liveStatus,
    crowdLevel,
    lightsOn,
    verifiedAt: status.verifiedAt || new Date().toISOString(),
    verificationCount: nextCount
  })

  return court
}

/** 现场场况上报：云端模式写云函数，本地模式只更新当前缓存便于开发调试。 */
async function syncReportCourtStatus(report) {
  if (_cloudEnabled && typeof wx !== 'undefined' && wx.cloud) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'reportCourtStatus',
        data: report
      })
      const result = res.result || { code: -1, msg: '场况提交失败' }
      if (result.code === 0 && result.status) {
        updateCourtStatusLocal(report.courtId, result.status)
      }
      return result
    } catch (e) {
      console.warn('[courts] 场况提交失败', e)
      return { code: -1, msg: '网络异常，稍后再试' }
    }
  }

  const updated = updateCourtStatusLocal(report.courtId, report)
  if (!updated) return { code: 404, msg: '球场不存在或已下架' }
  return {
    code: 0,
    msg: '场况已更新',
    status: {
      liveStatus: updated.liveStatus,
      crowdLevel: updated.crowdLevel,
      lightsOn: updated.lightsOn,
      verifiedAt: updated.verifiedAt,
      verificationCount: updated.verificationCount
    }
  }
}

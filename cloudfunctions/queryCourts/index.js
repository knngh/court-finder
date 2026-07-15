// 云函数 queryCourts —— 球场查询（已上线小程序的数据主入口）
// 部署：微信开发者工具右键 cloudfunctions/queryCourts → 上传并部署（云端安装依赖）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

function isAdminOpenId(openid) {
  const admins = (process.env.ADMIN_OPENIDS || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean)
  return !!openid && admins.includes(openid)
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Haversine 距离（km）
function calcDistance(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
function formatDistance(km) {
  const m = km * 1000
  return m < 1000 ? Math.round(m) + 'm' : km.toFixed(1) + 'km'
}

exports.main = async (event = {}) => {
  const { OPENID } = cloud.getWXContext()
  const {
    lat, lng, radius = 9999, freeOnly = false, sport = '', city = '',
    keyword = '', sortMode = 'distance', page = 0, pageSize = 50, includePending = false
  } = event

  // 组装查询条件（status 默认只返回已审核通过的）
  const where = {}
  if (!(includePending && isAdminOpenId(OPENID))) where.status = _.neq('pending')
  if (freeOnly) where.free = true
  if (sport) where.type = sport
  if (city) where.city = city
  if (keyword) {
    const safeKeyword = escapeRegExp(String(keyword).trim().slice(0, 30))
    if (safeKeyword) where.name = db.RegExp({ regexp: safeKeyword, options: 'i' })
  }

  let list = await db.collection('courts').where(where).limit(1000).get()
  let courts = list.data

  // 计算距离并按条件过滤/排序
  if (lat != null && lng != null) {
    courts = courts.map(c => {
      const d = calcDistance(lat, lng, c.lat, c.lng)
      return { ...c, distance: d, distanceText: formatDistance(d) }
    }).filter(c => c.distance <= radius)
  }

  if (sortMode === 'free_first') {
    courts.sort((a, b) => (a.free === b.free ? 0 : a.free ? -1 : 1) ||
      (a.distance || 999) - (b.distance || 999))
  } else if (sortMode === 'rating') {
    courts.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  } else {
    courts.sort((a, b) => (a.distance || 999) - (b.distance || 999))
  }

  const total = courts.length
  const safePage = Math.max(0, Number(page) || 0)
  const safePageSize = Math.min(100, Math.max(1, Number(pageSize) || 50))
  const start = safePage * safePageSize
  const paged = courts.slice(start, start + safePageSize)

  return { code: 0, total, list: paged, hasMore: start + safePageSize < total }
}

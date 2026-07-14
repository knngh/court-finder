// utils/storage.js - 统一 Storage 管理层
// 所有 wx.getStorageSync / wx.setStorageSync 调用收归此模块

const KEYS = {
  UGC_COURTS: 'ugc_courts',     // 用户贡献的球场
  USER_STATS: 'user_stats',     // 用户统计
  USER_INFO:  'user_info',      // 用户信息（头像/昵称）
  FAVORITES:  'favorites',      // 收藏 { courtId: timestamp }
  CHECKINS:   'checkins',       // 打卡 { courtId: [dateStr, ...] }
  REPORTS:    'reports',        // 纠错反馈 [{ courtId, type, msg, time }]
  REVIEWS:    'reviews',        // 用户评价 { courtId: [{ rating, text, time }] }
}

// ===== 通用读写 =====
function get(key, fallback) {
  try {
    const val = wx.getStorageSync(key)
    return val !== '' && val !== undefined ? val : fallback
  } catch (e) {
    console.warn('[storage] get fail:', key, e)
    return fallback
  }
}

function set(key, value) {
  try {
    wx.setStorageSync(key, value)
    return true
  } catch (e) {
    console.warn('[storage] set fail:', key, e)
    return false
  }
}

// ===== UGC 球场 =====
function getUGCCourts() {
  return get(KEYS.UGC_COURTS, [])
}

function saveUGCCourts(list) {
  return set(KEYS.UGC_COURTS, list)
}

function addUGCCourt(court) {
  const list = getUGCCourts()
  list.unshift(court)
  saveUGCCourts(list)
  return court
}

// ===== 用户统计 =====
function getUserStats() {
  return get(KEYS.USER_STATS, { checkins: 0, contributions: 0, reports: 0 })
}

function saveUserStats(stats) {
  return set(KEYS.USER_STATS, stats)
}

function incrStat(field, delta) {
  const stats = getUserStats()
  stats[field] = (stats[field] || 0) + (delta || 1)
  saveUserStats(stats)
  return stats
}

// ===== 用户信息 =====
function getUserInfo() {
  return get(KEYS.USER_INFO, {})
}

function saveUserInfo(info) {
  return set(KEYS.USER_INFO, info)
}

// ===== 收藏 =====
function getFavorites() {
  return get(KEYS.FAVORITES, {})
}

function toggleFavorite(courtId) {
  const favs = getFavorites()
  if (favs[courtId]) {
    delete favs[courtId]
  } else {
    favs[courtId] = Date.now()
  }
  set(KEYS.FAVORITES, favs)
  return !!favs[courtId]  // true = 已收藏
}

function isFavorite(courtId) {
  return !!getFavorites()[courtId]
}

// ===== 打卡 =====
function getCheckins() {
  return get(KEYS.CHECKINS, {})
}

function checkin(courtId) {
  const all = getCheckins()
  if (!all[courtId]) all[courtId] = []
  const today = new Date().toISOString().slice(0, 10)
  if (!all[courtId].includes(today)) {
    all[courtId].push(today)
    set(KEYS.CHECKINS, all)
    incrStat('checkins')
    return { isNew: true, total: all[courtId].length }
  }
  return { isNew: false, total: all[courtId].length }
}

function getCheckinCount(courtId) {
  const all = getCheckins()
  return (all[courtId] || []).length
}

// ===== 纠错反馈 =====
function getReports() {
  return get(KEYS.REPORTS, [])
}

function addReport(report) {
  const list = getReports()
  const entry = {
    ...report,
    time: Date.now(),
    id: 'rpt_' + Date.now()
  }
  list.unshift(entry)
  set(KEYS.REPORTS, list)
  incrStat('reports')
  return entry
}

// ===== 评价 =====
function getReviews(courtId) {
  const all = get(KEYS.REVIEWS, {})
  return courtId ? (all[courtId] || []) : all
}

function addReview(courtId, review) {
  const all = get(KEYS.REVIEWS, {})
  if (!all[courtId]) all[courtId] = []
  const entry = {
    ...review,
    time: Date.now(),
    id: 'rev_' + Date.now()
  }
  all[courtId].unshift(entry)
  set(KEYS.REVIEWS, all)
  return entry
}

// ===== 清除 =====
function clearAll() {
  Object.values(KEYS).forEach(k => {
    try { wx.removeStorageSync(k) } catch (e) {}
  })
}

module.exports = {
  KEYS,
  get, set,
  getUGCCourts, saveUGCCourts, addUGCCourt,
  getUserStats, saveUserStats, incrStat,
  getUserInfo, saveUserInfo,
  getFavorites, toggleFavorite, isFavorite,
  getCheckins, checkin, getCheckinCount,
  getReports, addReport,
  getReviews, addReview,
  clearAll
}

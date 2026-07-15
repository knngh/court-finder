// utils/courtStatus.js - 现场场况展示与格式化

const LIVE_STATUS_TEXT = {
  open: '现场可打',
  closed: '暂不可打',
  unknown: '待核验'
}

const CROWD_LEVEL_TEXT = {
  quiet: '人少',
  moderate: '人适中',
  busy: '人较多',
  unknown: '人流未知'
}

const VALID_LIVE_STATUSES = Object.keys(LIVE_STATUS_TEXT)
const VALID_CROWD_LEVELS = Object.keys(CROWD_LEVEL_TEXT)
const FRESH_WINDOW_MS = 2 * 60 * 60 * 1000

function normalizeEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

function normalizeLightsOn(value) {
  return typeof value === 'boolean' ? value : null
}

function normalizeVerifiedAt(value) {
  if (!value) return null
  const time = value instanceof Date ? value.getTime() : Date.parse(value)
  if (!Number.isFinite(time)) return null
  return new Date(time).toISOString()
}

function formatFreshness(verifiedAt, nowMs) {
  if (!verifiedAt) return '暂无现场核验'
  const verifiedMs = Date.parse(verifiedAt)
  if (!Number.isFinite(verifiedMs)) return '暂无现场核验'

  const diffMs = Math.max(0, nowMs - verifiedMs)
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return '刚刚核验'
  if (minutes < 60) return minutes + '分钟前核验'

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours + '小时前核验'

  return Math.floor(hours / 24) + '天前核验'
}

function getLightsText(lightsOn) {
  if (lightsOn === true) return '灯光已开'
  if (lightsOn === false) return '灯光未开'
  return '灯光待核验'
}

function buildCourtStatusSummary(court = {}, nowMs = Date.now()) {
  const liveStatus = normalizeEnum(court.liveStatus, VALID_LIVE_STATUSES, 'unknown')
  const crowdLevel = normalizeEnum(court.crowdLevel, VALID_CROWD_LEVELS, 'unknown')
  const lightsOn = normalizeLightsOn(court.lightsOn)
  const verifiedAt = normalizeVerifiedAt(court.verifiedAt)
  const verifiedMs = verifiedAt ? Date.parse(verifiedAt) : 0
  const verificationCount = Math.max(0, Number(court.verificationCount) || 0)

  return {
    liveStatus,
    liveStatusText: LIVE_STATUS_TEXT[liveStatus],
    liveStatusClass: 'live-' + liveStatus,
    crowdLevel,
    crowdLevelText: CROWD_LEVEL_TEXT[crowdLevel],
    crowdLevelClass: 'crowd-' + crowdLevel,
    lightsOn,
    lightsText: getLightsText(lightsOn),
    verifiedAt,
    freshnessText: formatFreshness(verifiedAt, nowMs),
    isFresh: !!verifiedAt && nowMs - verifiedMs <= FRESH_WINDOW_MS,
    verificationCount,
    verificationCountText: verificationCount > 0 ? verificationCount + '次核验' : '暂无核验'
  }
}

module.exports = {
  LIVE_STATUS_TEXT,
  CROWD_LEVEL_TEXT,
  VALID_LIVE_STATUSES,
  VALID_CROWD_LEVELS,
  buildCourtStatusSummary,
  formatFreshness
}

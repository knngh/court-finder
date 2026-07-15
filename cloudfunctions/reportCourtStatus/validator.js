const VALID_LIVE_STATUSES = ['open', 'closed', 'unknown']
const VALID_CROWD_LEVELS = ['quiet', 'moderate', 'busy', 'unknown']

function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
}

function isValidCourtId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value)
}

function isValidCoordinate(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
}

function normalizeLightsOn(value) {
  if (value === true || value === false || value === null) return value
  return undefined
}

function calcDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function validateStatusReportInput(event = {}) {
  const input = isPlainObject(event) ? event : {}
  const courtId = String(input.courtId || '').trim()
  const liveStatus = input.liveStatus
  const crowdLevel = input.crowdLevel
  const lightsOn = normalizeLightsOn(input.lightsOn)

  if (!isValidCourtId(courtId)) {
    return { ok: false, msg: '球场 ID 无效' }
  }
  if (!VALID_LIVE_STATUSES.includes(liveStatus)) {
    return { ok: false, msg: '场地状态无效' }
  }
  if (!VALID_CROWD_LEVELS.includes(crowdLevel)) {
    return { ok: false, msg: '人流状态无效' }
  }
  if (typeof lightsOn === 'undefined') {
    return { ok: false, msg: '灯光状态无效' }
  }

  if (!isPlainObject(input.userLocation)) {
    return { ok: false, msg: '需要定位后更新场况' }
  }

  const lat = Number(input.userLocation.lat)
  const lng = Number(input.userLocation.lng)
  if (!isValidCoordinate(lat, lng)) {
    return { ok: false, msg: '定位坐标无效' }
  }

  return {
    ok: true,
    value: {
      courtId,
      liveStatus,
      crowdLevel,
      lightsOn,
      userLocation: { lat, lng }
    }
  }
}

module.exports = {
  VALID_LIVE_STATUSES,
  VALID_CROWD_LEVELS,
  calcDistanceMeters,
  validateStatusReportInput
}

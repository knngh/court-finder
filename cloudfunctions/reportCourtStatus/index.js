// 云函数 reportCourtStatus —— 现场核验球场实时场况
// 客户端只提交状态；openid、时间、统计字段全部由云端生成。
const cloud = require('wx-server-sdk')
const { validateStatusReportInput, calcDistanceMeters } = require('./validator.js')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const MAX_ONSITE_DISTANCE_M = 800
const RATE_LIMIT_MS = 5 * 60 * 1000

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (!OPENID) {
    return { code: 401, msg: '请先登录后再更新场况' }
  }

  const parsed = validateStatusReportInput(event)
  if (!parsed.ok) {
    return { code: 1, msg: parsed.msg }
  }

  const { courtId, liveStatus, crowdLevel, lightsOn, userLocation } = parsed.value
  let court
  try {
    const courtRes = await db.collection('courts').doc(courtId).get()
    court = courtRes.data
  } catch (e) {
    return { code: 404, msg: '球场不存在或已下架' }
  }

  if (!court || court.status === 'pending') {
    return { code: 404, msg: '球场不存在或已下架' }
  }

  let locationVerified = false
  let locationDistanceM = null
  if (userLocation) {
    const courtLat = Number(court.lat)
    const courtLng = Number(court.lng)
    if (!Number.isFinite(courtLat) || !Number.isFinite(courtLng)) {
      return { code: 2, msg: '球场坐标异常，暂无法核验' }
    }

    const distanceM = calcDistanceMeters(userLocation.lat, userLocation.lng, courtLat, courtLng)
    if (distanceM > MAX_ONSITE_DISTANCE_M) {
      return { code: 3, msg: '请到球场附近再更新场况' }
    }
    locationVerified = true
    locationDistanceM = Math.round(distanceM)
  }

  const recentSince = new Date(Date.now() - RATE_LIMIT_MS)
  const recent = await db.collection('court_status_reports')
    .where({ courtId, createdBy: OPENID, createTime: _.gte(recentSince) })
    .limit(1)
    .get()
  if (recent.data && recent.data.length > 0) {
    return { code: 4, msg: '更新太频繁，请稍后再试' }
  }

  const serverTime = db.serverDate()
  const reportRes = await db.collection('court_status_reports').add({
    data: {
      courtId,
      liveStatus,
      crowdLevel,
      lightsOn,
      locationVerified,
      locationDistanceM,
      createdBy: OPENID,
      createTime: serverTime
    }
  })

  await db.collection('courts').doc(courtId).update({
    data: {
      liveStatus,
      crowdLevel,
      lightsOn,
      verifiedAt: serverTime,
      verificationCount: _.inc(1),
      updatedAt: serverTime
    }
  })

  const nextCount = (Number(court.verificationCount) || 0) + 1
  return {
    code: 0,
    msg: '场况已更新',
    reportId: reportRes._id || reportRes.id,
    status: {
      liveStatus,
      crowdLevel,
      lightsOn,
      verifiedAt: new Date().toISOString(),
      verificationCount: nextCount
    }
  }
}

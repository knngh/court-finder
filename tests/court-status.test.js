const test = require('node:test')
const assert = require('node:assert/strict')

const clientStatus = require('../miniprogram/utils/courtStatus.js')
const { validateStatusReportInput, calcDistanceMeters } = require('../cloudfunctions/reportCourtStatus/validator.js')

test('client status summary defaults unknown fields safely', () => {
  const summary = clientStatus.buildCourtStatusSummary({}, Date.parse('2026-07-15T12:00:00+08:00'))

  assert.equal(summary.liveStatus, 'unknown')
  assert.equal(summary.liveStatusText, '待核验')
  assert.equal(summary.crowdLevel, 'unknown')
  assert.equal(summary.crowdLevelText, '人流未知')
  assert.equal(summary.lightsText, '灯光待核验')
  assert.equal(summary.freshnessText, '暂无现场核验')
  assert.equal(summary.isFresh, false)
})

test('client status summary formats fresh verified reports', () => {
  const summary = clientStatus.buildCourtStatusSummary({
    liveStatus: 'open',
    crowdLevel: 'busy',
    lightsOn: true,
    verifiedAt: '2026-07-15T11:45:00+08:00',
    verificationCount: 3
  }, Date.parse('2026-07-15T12:00:00+08:00'))

  assert.equal(summary.liveStatusText, '现场可打')
  assert.equal(summary.crowdLevelText, '人较多')
  assert.equal(summary.lightsText, '灯光已开')
  assert.equal(summary.freshnessText, '15分钟前核验')
  assert.equal(summary.isFresh, true)
  assert.equal(summary.verificationCountText, '3次核验')
})

test('client status summary marks stale reports', () => {
  const summary = clientStatus.buildCourtStatusSummary({
    liveStatus: 'closed',
    crowdLevel: 'quiet',
    lightsOn: false,
    verifiedAt: '2026-07-15T05:00:00+08:00',
    verificationCount: 1
  }, Date.parse('2026-07-15T12:00:00+08:00'))

  assert.equal(summary.liveStatusText, '暂不可打')
  assert.equal(summary.crowdLevelText, '人少')
  assert.equal(summary.lightsText, '灯光未开')
  assert.equal(summary.freshnessText, '7小时前核验')
  assert.equal(summary.isFresh, false)
})

test('status report validation accepts only client-controlled report fields', () => {
  const result = validateStatusReportInput({
    courtId: 'ugc_12345',
    liveStatus: 'open',
    crowdLevel: 'moderate',
    lightsOn: false,
    userLocation: { lat: 22.549, lng: 114.078 },
    verifiedBy: 'attacker',
    verificationCount: 999
  })

  assert.equal(result.ok, true)
  assert.deepEqual(result.value, {
    courtId: 'ugc_12345',
    liveStatus: 'open',
    crowdLevel: 'moderate',
    lightsOn: false,
    userLocation: { lat: 22.549, lng: 114.078 }
  })
})

test('status report validation rejects invalid enum and coordinates', () => {
  assert.deepEqual(validateStatusReportInput({
    courtId: '1',
    liveStatus: 'maybe',
    crowdLevel: 'quiet',
    lightsOn: null
  }), { ok: false, msg: '场地状态无效' })

  assert.deepEqual(validateStatusReportInput({
    courtId: '1',
    liveStatus: 'open',
    crowdLevel: 'quiet',
    lightsOn: null,
    userLocation: { lat: 120, lng: 114 }
  }), { ok: false, msg: '定位坐标无效' })
})

test('status report validation requires location for on-site reports', () => {
  assert.deepEqual(validateStatusReportInput({
    courtId: '1',
    liveStatus: 'open',
    crowdLevel: 'quiet',
    lightsOn: null
  }), { ok: false, msg: '需要定位后更新场况' })
})

test('distance helper returns meters for on-site verification', () => {
  const meters = calcDistanceMeters(22.549, 114.078, 22.55, 114.079)
  assert.ok(meters > 150 && meters < 153)
})

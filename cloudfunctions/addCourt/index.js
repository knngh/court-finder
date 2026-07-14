// 云函数 addCourt —— UGC 提交新球场（含内容安全审核）
// 合规要点：文本走 msgSecCheck，图片走 imgSecCheck；审核通过前 status='pending' 不对外展示
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const f = event.court || {}

  // 基础校验
  if (!f.name || !f.type || f.lat == null || f.lng == null) {
    return { code: 1, msg: '缺少必填字段（名称/类型/坐标）' }
  }

  // 文本安全检测（微信内容安全 API）
  const textParts = [f.name, f.address, f.review, (f.tags || []).join(' ')]
    .filter(Boolean).join('\n')
  try {
    await cloud.openapi.security.msgSecCheck({ content: textParts })
  } catch (e) {
    return { code: 2, msg: '内容包含违规信息，未通过审核' }
  }

  // 图片安全检测
  const images = f.images || []
  for (const img of images) {
    try {
      await cloud.openapi.security.imgSecCheck({ img: { url: img } })
    } catch (e) {
      return { code: 3, msg: '图片未通过安全检测' }
    }
  }

  const record = {
    _id: 'ugc_' + Date.now(),
    name: f.name,
    type: f.type,
    typeName: f.typeName || f.type,
    lat: f.lat,
    lng: f.lng,
    free: !!f.free,
    price: f.free ? '免费' : (f.price || '收费'),
    feeDesc: f.free ? '免费' : (f.price || '收费'),
    rating: 0,
    address: f.address || '',
    city: f.city || '',
    district: f.district || '',
    hours: f.hours || '未知',
    review: f.review || '',
    tags: f.tags || [],
    status: 'pending',          // 待人工/自动审核，默认不展示
    indoor: !!f.indoor,
    hasLight: !!f.hasLight,
    images: images,
    source: 'ugc',
    createdBy: OPENID,
    createTime: db.serverDate()
  }

  await db.collection('courts').add({ data: record })
  return { code: 0, msg: '提交成功，审核通过后将展示', id: record._id }
}

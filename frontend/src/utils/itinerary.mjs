/** Pure itinerary utilities; no network, DOM or API keys required. */
export function escapeMarkup(value) {
  const replacements = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}
  return String(value ?? '').replace(/[&<>"']/g, char => replacements[char])
}

export function isValidCoordinate(location) {
  return location != null &&
    Number.isFinite(location.longitude) && Math.abs(location.longitude) <= 180 &&
    Number.isFinite(location.latitude) && Math.abs(location.latitude) <= 90
}

function markdownText(value) {
  // Collapse line breaks and neutralize Markdown/HTML from generated text.
  return escapeMarkup(String(value ?? '').replace(/\s+/g, ' ').trim())
    .replace(/[\\`*_{}\[\]()#+.!|~]/g, '\\$&')
    .replace(/^- /, '\\- ')
}

function estimate(value) {
  return Number.isFinite(value) && value >= 0 ? '¥' + value : '未提供'
}

export function formatTemperature(value) {
  return Number.isFinite(value) ? value + '℃' : '温度暂无'
}

export function itineraryMarkdown(plan, budget = plan.budget) {
  const t = markdownText
  const lines = [
    '# ' + t(plan.city) + '旅行计划',
    '',
    plan.example ? '> 示例行程，仅供体验，不代表实时信息。' : '> AI 生成的行程与费用估算，仅供参考。请核实开放时间、价格与预约要求。',
    '',
    '日期：' + t(plan.start_date) + ' 至 ' + t(plan.end_date),
    '',
    '## 总体建议',
    t(plan.overall_suggestions) || '暂无',
    ''
  ]

  if (budget) {
    lines.push('## 预算（估算）',
      '- 景点门票：' + estimate(budget.total_attractions),
      '- 酒店住宿：' + estimate(budget.total_hotels),
      '- 餐饮费用：' + estimate(budget.total_meals),
      '- 交通费用：' + estimate(budget.total_transportation),
      '- 预估总费用：' + estimate(budget.total),
      '', '缺少报价的项目可能按 ¥0 计，请自行核实。', '')
  }

  const labels = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '小吃' }
  for (const [index, day] of plan.days.entries()) {
    lines.push('## 第 ' + (index + 1) + ' 天（' + t(day.date) + '）', '',
      t(day.description), '',
      '- 交通：' + (t(day.transportation) || '未提供'),
      '- 住宿偏好：' + (t(day.accommodation) || '未提供'), '', '### 景点')
    for (const [placeIndex, place] of day.attractions.entries()) {
      lines.push((placeIndex + 1) + '. **' + t(place.name) + '**',
        '   - 地址：' + (t(place.address) || '未提供'),
        '   - 建议游览：' + (Number.isFinite(place.visit_duration) ? place.visit_duration + ' 分钟' : '未提供'),
        '   - 门票估算：' + estimate(place.ticket_price),
        '   - 简介：' + (t(place.description) || '暂无'))
    }
    if (!day.attractions.length) lines.push('暂无景点。')
    lines.push('', '### 餐饮')
    for (const meal of day.meals) {
      lines.push('- ' + (labels[meal.type] || t(meal.type)) + '：' + t(meal.name) + '（' + estimate(meal.estimated_cost) + '）')
      if (meal.address) lines.push('  - 地址：' + t(meal.address))
      if (meal.description) lines.push('  - ' + t(meal.description))
    }
    if (!day.meals.length) lines.push('暂无餐饮安排。')
    if (day.hotel) {
      lines.push('', '### 住宿建议',
        '- ' + t(day.hotel.name),
        '- 地址：' + (t(day.hotel.address) || '未提供'),
        '- 每晚估算：' + estimate(day.hotel.estimated_cost))
    }
    lines.push('')
  }

  if (plan.weather_info?.length) {
    lines.push('## 天气参考', '天气仅为生成时参考，请以出行前的实际预报为准。')
    for (const weather of plan.weather_info) {
      lines.push('- ' + t(weather.date) + '：白天 ' + t(weather.day_weather) + ' ' + formatTemperature(weather.day_temp) + '；夜间 ' + t(weather.night_weather) + ' ' + formatTemperature(weather.night_temp))
    }
    lines.push('')
  }

  return lines.join('\n') + '\n'
}

export function itineraryFilename(plan) {
  const city = String(plan.city ?? '').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').slice(0, 60).trim()
  const date = String(plan.start_date ?? '').replace(/[^0-9-]/g, '').slice(0, 10)
  return '旅行计划_' + (city || '未命名') + (date ? '_' + date : '') + '.md'
}

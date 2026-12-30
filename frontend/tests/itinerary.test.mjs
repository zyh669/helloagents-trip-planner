import test from 'node:test'
import assert from 'node:assert/strict'
import { escapeMarkup, isValidCoordinate, itineraryMarkdown, itineraryFilename } from '../src/utils/itinerary.mjs'

const day = (date, day_index, name) => ({
  date, day_index, description: '慢旅行', transportation: '公共交通', accommodation: '经济型酒店',
  attractions: [{ name, address: '西湖区', location: {longitude: 120, latitude: 30},
    visit_duration: 60, description: '游览', ticket_price: 30 }],
  meals: [{ type: 'lunch', name: '面馆', estimated_cost: 20 }],
  hotel: { name: '酒店A', address: '市中心', estimated_cost: 100 }
})
const plan = {
  city: '杭州', start_date: '2027-01-01', end_date: '2027-01-02',
  days: [day('2027-01-01', 0, '西湖'), day('2027-01-02', 1, '灵隐寺')],
  overall_suggestions: '提前预约', weather_info: [],
  budget: {total_attractions: 60, total_hotels: 100, total_meals: 40, total_transportation: 10, total: 210}
}

test('escapes markup before rendering map popup and placeholder image', () => {
  assert.equal(escapeMarkup('<img src=x onerror="alert(1)">&\''),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&amp;&#39;')
})
test('coordinates accept valid zero and reject absent or invalid numbers', () => {
  assert.equal(isValidCoordinate({longitude: 0, latitude: 0}), true)
  for (const coord of [null, {}, {longitude: 181, latitude: 0}, {longitude: 0, latitude: NaN}, {longitude: '120', latitude: 30}]) {
    assert.equal(isValidCoordinate(coord), false)
  }
})
test('markdown includes every day, meal, hotel and updated budget without needing a map', () => {
  const result = itineraryMarkdown(plan, {...plan.budget, total: 180, total_attractions: 30})
  for (const value of ['第 1 天', '第 2 天', '2027-01-02', '西湖', '灵隐寺', '面馆', '酒店A', '¥180', '提前预约']) {
    assert.ok(result.includes(value), value)
  }
  assert.ok(!result.includes('¥210'))
})
test('markdown tolerates absent optional sections and marks examples as examples', () => {
  const example = {...plan, example: true, budget: undefined, days: [{...plan.days[0], hotel: undefined, meals: []}]}
  assert.ok(itineraryMarkdown(example).includes('示例'))
  assert.ok(!itineraryMarkdown(example).includes('undefined'))
})
test('markdown renders model text literally rather than as a link or HTML', () => {
  const unsafe = {...plan, overall_suggestions: '[click](javascript:alert(1))\n<script>alert(1)</script>'}
  const result = itineraryMarkdown(unsafe)
  assert.ok(!result.includes('[click]('))
  assert.ok(!result.includes('<script>'))
})
test('filename removes Windows path separators and invalid characters', () => {
  const name = itineraryFilename({...plan, city: '杭州/西湖:*?'})
  assert.ok(!/[<>:"/\\|?*]/.test(name))
  assert.ok(name.endsWith('.md'))
  assert.ok(name.includes('2027-01-01'))
})

test('unknown temperature is not exported as a freezing forecast', () => {
  const result = itineraryMarkdown({...plan, weather_info: [
    {date: '2027-01-01', day_weather: '阴', night_weather: '未知', day_temp: 0, night_temp: null}
  ]})
  assert.ok(result.includes('0℃'))
  assert.ok(result.includes('温度暂无'))
})

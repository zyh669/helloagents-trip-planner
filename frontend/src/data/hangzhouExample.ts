import type { TripPlan } from '@/types'

export const hangzhouExample: TripPlan = {
  "example": true,
  "city": "杭州",
  "start_date": "2026-12-12",
  "end_date": "2026-12-13",
  "days": [
    {
      "date": "2026-12-12",
      "day_index": 0,
      "description": "沿西湖步行，下午留出休息时间。",
      "transportation": "公共交通",
      "accommodation": "湖滨附近",
      "attractions": [
        {
          "name": "西湖湖滨",
          "address": "上城区湖滨",
          "location": {
            "longitude": 120.159,
            "latitude": 30.253
          },
          "visit_duration": 80,
          "description": "沿湖步行，欣赏西湖和远山。",
          "ticket_price": 0
        },
        {
          "name": "雷峰塔",
          "address": "西湖区南山路",
          "location": {
            "longitude": 120.148,
            "latitude": 30.232
          },
          "visit_duration": 60,
          "description": "从塔上看西湖。门票为示例金额。",
          "ticket_price": 40
        }
      ],
      "meals": [
        {
          "type": "lunch",
          "name": "片儿川与杭州小吃",
          "estimated_cost": 70
        }
      ],
      "hotel": {
        "name": "湖滨附近住宿（示例）",
        "address": "上城区湖滨",
        "price_range": "约 ¥260",
        "rating": "—",
        "distance": "湖滨附近",
        "type": "经济型酒店",
        "estimated_cost": 260
      }
    },
    {
      "date": "2026-12-13",
      "day_index": 1,
      "description": "逛老街，留足返程时间。",
      "transportation": "公共交通",
      "accommodation": "返程",
      "attractions": [
        {
          "name": "河坊街",
          "address": "上城区河坊街",
          "location": {
            "longitude": 120.17,
            "latitude": 30.238
          },
          "visit_duration": 90,
          "description": "从吴山广场步行进入老街。",
          "ticket_price": 0
        },
        {
          "name": "南宋御街",
          "address": "上城区中山中路",
          "location": {
            "longitude": 120.171,
            "latitude": 30.244
          },
          "visit_duration": 50,
          "description": "看看历史街区的商铺和建筑。",
          "ticket_price": 0
        }
      ],
      "meals": [
        {
          "type": "lunch",
          "name": "杭帮菜",
          "estimated_cost": 70
        }
      ]
    }
  ],
  "weather_info": [],
  "overall_suggestions": "这是固定的杭州两日示例。价格为演示估算，路线按景点顺序展示。",
  "budget": {
    "total_attractions": 40,
    "total_hotels": 260,
    "total_meals": 140,
    "total_transportation": 50,
    "total": 490
  }
}

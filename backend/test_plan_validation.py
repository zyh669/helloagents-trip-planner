"""Regression checks for the itinerary contract, independent of external services."""

from copy import deepcopy
import json
import unittest

from pydantic import ValidationError

from app.models.schemas import TripRequest
from app.services.plan_validation import PlanningError, parse_plan


REQUEST = dict(city="杭州", start_date="2026-12-31", end_date="2027-01-01",
               travel_days=2, transportation="公共交通", accommodation="经济型酒店")

DAY = dict(description="示例", transportation="公交", accommodation="酒店",
           attractions=[dict(name="景点", address="地址", location=dict(longitude=120, latitude=30),
                             visit_duration=60, description="描述", ticket_price=30)],
           meals=[dict(name="午餐", type="lunch", estimated_cost=20)],
           hotel=dict(name="酒店", estimated_cost=150))

RESULT = dict(city="杭州市", start_date=REQUEST["start_date"], end_date=REQUEST["end_date"],
              days=[dict(DAY, date=REQUEST["start_date"], day_index=0),
                    dict(DAY, date=REQUEST["end_date"], day_index=1)],
              overall_suggestions="建议", budget=dict(total=9999, total_attractions=999, total_transportation=10))


class RequestTests(unittest.TestCase):
    def test_cross_year_and_single_day(self):
        self.assertEqual(TripRequest(**REQUEST).travel_days, 2)
        one_day = dict(REQUEST, end_date=REQUEST["start_date"], travel_days=1)
        self.assertEqual(TripRequest(**one_day).travel_days, 1)

    def test_rejects_inconsistent_inputs(self):
        for changes in (dict(city="   "), dict(start_date="2026-02-29"),
                        dict(start_date="20261231"), dict(end_date="2026-12-30"),
                        dict(travel_days=3)):
            with self.subTest(changes=changes), self.assertRaises(ValidationError):
                TripRequest(**(REQUEST | changes))


class PlanTests(unittest.TestCase):
    def setUp(self):
        self.request = TripRequest(**REQUEST)

    def test_fenced_json_and_recomputed_budget(self):
        fence = chr(96) * 3
        response = f"行程如下\n{fence}json\n{json.dumps(RESULT)}\n{fence}"
        plan = parse_plan(response, self.request)
        self.assertEqual(plan.city, "杭州")
        self.assertEqual(plan.budget.model_dump(), {
            "total_attractions": 60, "total_hotels": 150, "total_meals": 40,
            "total_transportation": 10, "total": 260,
        })

    def test_rejects_impossible_plan(self):
        variants = [dict(RESULT, city="北京"), dict(RESULT, days=RESULT["days"][:1]),
                    dict(RESULT, days=list(reversed(RESULT["days"]))),
                    dict(RESULT, end_date="2027-01-02")]
        for invalid in variants:
            with self.subTest(invalid=invalid), self.assertRaises(PlanningError):
                parse_plan(json.dumps(invalid), self.request)
        with self.assertRaises(PlanningError):
            parse_plan("模型没有输出 JSON", self.request)

    def test_rejects_negative_line_items_and_invalid_coordinates(self):
        for field, bad in (("ticket_price", -2), ("location", {"longitude": 200, "latitude": 30})):
            result = deepcopy(RESULT)
            result["days"][0]["attractions"][0][field] = bad
            with self.subTest(field=field), self.assertRaises(PlanningError):
                parse_plan(json.dumps(result), self.request)

    def test_rejects_empty_days_and_invalid_visit_duration(self):
        for change in ([], None, [dict(DAY["attractions"][0], visit_duration=0)],
                       [dict(DAY["attractions"][0], visit_duration=1441)]):
            result = deepcopy(RESULT)
            if change is None:
                del result["days"][0]["attractions"]
            else:
                result["days"][0]["attractions"] = change
            with self.subTest(change=change), self.assertRaises(PlanningError):
                parse_plan(json.dumps(result), self.request)

    def test_weather_is_optional_and_only_uses_itinerary_dates(self):
        result = deepcopy(RESULT)
        result["weather_info"] = [
            {"date": "2027-01-02", "day_weather": "晴", "day_temp": 12},
            {"date": "2027-01-01", "day_weather": "未知", "day_temp": "未知", "night_temp": ""},
            {"date": "2026-12-31", "day_weather": "晴", "day_temp": "0℃", "night_temp": -2},
            {"date": "2026-12-31", "day_weather": "雨", "day_temp": 13},
        ]
        weather = parse_plan(json.dumps(result), self.request).weather_info
        self.assertEqual([item.date for item in weather], ["2026-12-31", "2027-01-01"])
        self.assertEqual(weather[0].day_temp, 0)
        self.assertEqual(weather[0].night_temp, -2)
        self.assertIsNone(weather[1].day_temp)
        self.assertIsNone(weather[1].night_temp)

    def test_missing_weather_does_not_invent_zero_temperature(self):
        result = deepcopy(RESULT)
        result["weather_info"] = [{"date": "2026-12-31", "day_weather": "阴"}]
        weather = parse_plan(json.dumps(result), self.request).weather_info[0]
        self.assertIsNone(weather.day_temp)
        self.assertIsNone(weather.night_temp)


if __name__ == "__main__":
    unittest.main()

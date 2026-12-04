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


if __name__ == "__main__":
    unittest.main()

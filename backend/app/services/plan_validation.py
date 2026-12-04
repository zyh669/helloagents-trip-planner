"""Turn a model response into an itinerary that satisfies the request."""

from datetime import date, timedelta
import json
import re

from ..models.schemas import Budget, TripPlan, TripRequest


class PlanningError(RuntimeError):
    """A planning failure whose message is safe to show to the user."""


def parse_plan(response: str, request: TripRequest) -> TripPlan:
    """Validate the itinerary and calculate the budget from its line items."""
    try:
        fence = re.search(r"\x60{3}(?:json)?\s*(\{.*?\})\s*\x60{3}", response, re.DOTALL | re.IGNORECASE)
        if fence:
            text = fence.group(1)
        else:
            first, last = response.find("{"), response.rfind("}")
            if first == -1:
                raise ValueError("Missing JSON object")
            text = response[first:last + 1]
        payload = json.loads(text)
        if not isinstance(payload, dict):
            raise ValueError("Expected a JSON object")
        raw_budget = payload.get("budget")
        if isinstance(raw_budget, dict):
            payload["budget"] = {"total_transportation": raw_budget.get("total_transportation", 0)}
        plan = TripPlan.model_validate(payload)
    except (ValueError, TypeError) as exc:
        raise PlanningError("未生成有效行程，请调整出行要求或稍后重试。") from exc

    start = date.fromisoformat(request.start_date)
    expected = [(index, (start + timedelta(days=index)).isoformat())
                for index in range(request.travel_days)]
    if (
        plan.city.strip().removesuffix("市") != request.city.removesuffix("市")
        or (plan.start_date, plan.end_date) != (request.start_date, request.end_date)
        or [(day.day_index, day.date) for day in plan.days] != expected
    ):
        raise PlanningError("生成的行程与所选目的地或日期不符，请重新生成。")

    plan.city = request.city
    tickets = sum(place.ticket_price for day in plan.days for place in day.attractions)
    meals = sum(meal.estimated_cost for day in plan.days for meal in day.meals)
    hotels = sum(day.hotel.estimated_cost for day in plan.days[:-1] if day.hotel is not None)
    transit = plan.budget.total_transportation if plan.budget else 0
    plan.budget = Budget(total_attractions=tickets, total_meals=meals, total_hotels=hotels,
                         total_transportation=transit, total=tickets + meals + hotels + transit)
    return plan

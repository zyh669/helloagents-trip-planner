import type { Budget, Location, TripPlan } from '../types/index'
export function escapeMarkup(value: unknown): string
export function isValidCoordinate(location: unknown): location is Location
export function itineraryMarkdown(plan: TripPlan, budget?: Budget | null): string
export function itineraryFilename(plan: TripPlan): string
export function formatTemperature(value: unknown): string

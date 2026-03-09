export function calculateRiskScore(spot) {
  const total = Number(spot.totalIncidents) || 0
  const night = Number(spot.nightIncidents) || 0
  const suv = Number(spot.suvIncidents) || 0

  const base = total * 2
  const nightBoost = night * 1.5
  const suvBoost = suv * 1.2

  return Math.round(base + nightBoost + suvBoost)
}

export function classifyRisk(score) {
  if (score >= 120) return "high"
  if (score >= 60) return "medium"
  return "low"
}
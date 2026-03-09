import { calculateRiskScore, classifyRisk } from "../utils/riskScoring"

export default function DashboardPanel({ hotspots }) {

  // total incidents
  const totalIncidents = hotspots.reduce(
    (sum, spot) => sum + Number(spot.incidents || 0),
    0
  )

  // group by location for risk scoring
  const grouped = {}

  hotspots.forEach((spot) => {
    if (!grouped[spot.location]) {
      grouped[spot.location] = {
        location: spot.location,
        totalIncidents: 0,
        nightIncidents: 0,
        suvIncidents: 0
      }
    }

    grouped[spot.location].totalIncidents += Number(spot.incidents)

    if (spot.time_of_day === "Night") {
      grouped[spot.location].nightIncidents += Number(spot.incidents)
    }

    if (spot.vehicle_type === "SUV") {
      grouped[spot.location].suvIncidents += Number(spot.incidents)
    }
  })

  const enrichedHotspots = Object.values(grouped).map((spot) => {
    const score = calculateRiskScore(spot)

    return {
      ...spot,
      score,
      risk_level: classifyRisk(score)
    }
  })

  const highRisk = enrichedHotspots.filter(
    (h) => h.risk_level === "high"
  ).length

  const mediumRisk = enrichedHotspots.filter(
    (h) => h.risk_level === "medium"
  ).length

  const lowRisk = enrichedHotspots.filter(
    (h) => h.risk_level === "low"
  ).length

  // monthly trends
  const monthlyTrends = {}

  hotspots.forEach((spot) => {
    const month = spot.month

    if (!monthlyTrends[month]) {
      monthlyTrends[month] = 0
    }

    monthlyTrends[month] += Number(spot.incidents)
  })

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg mb-4">
      <h2 className="text-xl font-bold mb-4">
        Smash-and-Grab Analytics
      </h2>

      <div className="space-y-2">
        <p><strong>Total Incidents:</strong> {totalIncidents}</p>

        <p className="text-red-600">
          <strong>High Risk Areas:</strong> {highRisk}
        </p>

        <p className="text-orange-500">
          <strong>Medium Risk Areas:</strong> {mediumRisk}
        </p>

        <p className="text-green-600">
          <strong>Low Risk Areas:</strong> {lowRisk}
        </p>
      </div>

      <div className="mt-4">
        <h3 className="font-semibold mb-2">Monthly Trends</h3>

        {Object.entries(monthlyTrends).map(([month, value]) => (
          <p key={month}>
            {month}: {value} incidents
          </p>
        ))}
      </div>
    </div>
  )
}
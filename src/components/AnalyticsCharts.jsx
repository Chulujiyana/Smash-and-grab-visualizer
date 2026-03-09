import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

export default function AnalyticsCharts({ hotspots }) {

  // Monthly incidents
  const monthlyData = {}
  hotspots.forEach((h) => {
    if (!monthlyData[h.month]) monthlyData[h.month] = 0
    monthlyData[h.month] += Number(h.incidents)
  })

  const monthlyChartData = Object.entries(monthlyData).map(([month, incidents]) => ({
    month,
    incidents
  }))

  // Time-of-day incidents
  const timeData = {}
  hotspots.forEach((h) => {
    if (!timeData[h.time_of_day]) timeData[h.time_of_day] = 0
    timeData[h.time_of_day] += Number(h.incidents)
  })

  const timeChartData = Object.entries(timeData).map(([time, incidents]) => ({
    time,
    incidents
  }))

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">

      {/* Monthly Chart */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="font-bold mb-4">Monthly Incidents</h3>

        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={monthlyChartData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="incidents" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Time of Day Chart */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="font-bold mb-4">Incidents by Time of Day</h3>

        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={timeChartData}>
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="incidents" />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
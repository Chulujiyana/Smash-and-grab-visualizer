import { useState, useEffect } from "react"
import Papa from "papaparse"

import MapView from "./components/MapView"
import DashboardPanel from "./components/DashboardPanel"
import AnalyticsCharts from "./components/AnalyticsCharts"

function App() {

  const [hotspots, setHotspots] = useState([])

  useEffect(() => {
    Papa.parse("/hotspots.csv", {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        setHotspots(results.data)
      },
    })
  }, [])

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-3xl font-bold mb-6">
        Cape Town Smash-and-Grab Risk Dashboard
      </h1>

      <DashboardPanel hotspots={hotspots} />

      <AnalyticsCharts hotspots={hotspots} />

      <MapView hotspots={hotspots} />

    </div>
  )
}

export default App
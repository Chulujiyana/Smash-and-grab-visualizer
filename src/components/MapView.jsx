import { useState, useMemo, useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { calculateRiskScore, classifyRisk } from "../utils/riskScoring"
import "leaflet.heat"


// 🔥 Heatmap Layer
function HeatmapLayer({ hotspots }) {
  const map = useMap()

  useEffect(() => {
    if (!hotspots.length) return

    const points = hotspots.map((h) => [
      Number(h.lat),
      Number(h.lng),
      Number(h.incidents)
    ])

    const heat = L.heatLayer(points, {
      radius: 30,
      blur: 20,
      maxZoom: 17,
      gradient: {
        0.2: "green",
        0.4: "yellow",
        0.6: "orange",
        0.8: "red"
      }
    }).addTo(map)

    return () => {
      map.removeLayer(heat)
    }
  }, [hotspots, map])

  return null
}


// Marker icon generator
const createCustomIcon = (color) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  })


export default function MapView({ hotspots }) {

  const [selectedRisk, setSelectedRisk] = useState("all")
  const [minIncidents, setMinIncidents] = useState(0)


  // Aggregate by location
  const aggregatedHotspots = useMemo(() => {

    const grouped = {}

    hotspots.forEach((spot) => {

      if (!grouped[spot.location]) {
        grouped[spot.location] = {
          id: spot.location,
          location: spot.location,
          lat: Number(spot.lat),
          lng: Number(spot.lng),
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

    return Object.values(grouped)

  }, [hotspots])


  // Filtering
  const filteredHotspots = useMemo(() => {

    return aggregatedHotspots.filter((spot) => {

      const score = calculateRiskScore(spot)
      const riskLevel = classifyRisk(score)

      const riskMatch =
        selectedRisk === "all" || riskLevel === selectedRisk

      const incidentMatch =
        spot.totalIncidents >= minIncidents

      return riskMatch && incidentMatch

    })

  }, [aggregatedHotspots, selectedRisk, minIncidents])


  return (
    <div className="w-full mt-4">

      {/* Controls */}
      <div className="bg-white p-4 rounded-xl shadow mb-4 flex gap-4 items-center">

        <select
          value={selectedRisk}
          onChange={(e) => setSelectedRisk(e.target.value)}
          className="border rounded px-3 py-1"
        >
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <input
          type="number"
          value={minIncidents}
          onChange={(e) => setMinIncidents(Number(e.target.value))}
          className="border rounded px-3 py-1 w-24"
          placeholder="Min incidents"
        />

        <button
          onClick={() => {
            setSelectedRisk("all")
            setMinIncidents(0)
          }}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Reset
        </button>

      </div>


      {/* Map */}
      <div className="h-[500px] w-full relative">

        <MapContainer
          center={[-33.9249, 18.4241]}
          zoom={12}
          scrollWheelZoom={true}
          className="h-full w-full rounded-xl"
        >

          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <HeatmapLayer hotspots={hotspots} />

          {filteredHotspots.map((spot) => {

            const score = calculateRiskScore(spot)
            const riskLevel = classifyRisk(score)

            let iconColor = "blue"

            if (riskLevel === "high") iconColor = "red"
            else if (riskLevel === "medium") iconColor = "orange"
            else if (riskLevel === "low") iconColor = "green"

            return (
              <Marker
                key={spot.id}
                position={[spot.lat, spot.lng]}
                icon={createCustomIcon(iconColor)}
              >

                <Popup>
                  <strong>{spot.location}</strong>
                  <br />
                  Total Incidents: {spot.totalIncidents}
                  <br />
                  Night Incidents: {spot.nightIncidents}
                  <br />
                  SUV Incidents: {spot.suvIncidents}
                  <br />
                  Risk Score: {score}
                  <br />
                  Risk Level: {riskLevel.toUpperCase()}
                </Popup>

              </Marker>
            )

          })}

        </MapContainer>


        {/* Map Legend */}
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            right: "20px",
            background: "white",
            padding: "10px",
            borderRadius: "8px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.3)"
          }}
        >
          <strong>Risk Levels</strong>
          <br />
          🔴 High Risk
          <br />
          🟠 Medium Risk
          <br />
          🟢 Low Risk
        </div>

      </div>

    </div>
  )
}
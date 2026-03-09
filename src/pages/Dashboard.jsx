import MapView from "../components/MapView"
export default function Dashboard() {
  return (
    <div className="h-screen w-full bg-gray-100">
      <header className="bg-black text-white p-4 text-xl font-bold">
        Smash & Grab Hotspot Visualizer 🚗
      </header>

      <div className="p-4">
        <h2 className="text-2xl font-semibold">
          Incident Map
        </h2>
        <MapView / >
      </div>
    </div>
  )
}
import { useState, useEffect } from "react"
import { WiDaySunny, WiRain, WiSnow, WiThunderstorm, WiCloudy, WiFog } from "react-icons/wi"
import { FiSearch, FiWind, FiEye, FiDroplet } from "react-icons/fi"
import { BsThermometerHalf, BsSunrise, BsSunset } from "react-icons/bs"

const API_KEY = "fa59853dbc51767a6fa4eec1c1e3e6c9"

function App() {
  const [city, setCity] = useState("")
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [aqi, setAqi] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [unit, setUnit] = useState("metric")
  const [history, setHistory] = useState([])
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const convertTemp = (temp) => {
    if (unit === "imperial") return Math.round((temp * 9/5) + 32)
    return Math.round(temp)
  }

  const tempSymbol = unit === "metric" ? "°C" : "°F"

  const getWeather = async () => {
    if (!city.trim()) return
    setLoading(true)
    setError("")
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      )
      if (!res.ok) throw new Error("City not found! Please check the name.")
      const data = await res.json()
      setWeather(data)
      setHistory(prev => {
        const updated = [city, ...prev.filter(c => c !== city)].slice(0, 5)
        return updated
      })
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
      )
      const forecastData = await forecastRes.json()
      const daily = forecastData.list.filter((_, i) => i % 8 === 0).slice(0, 5)
      setForecast(daily)
      const aqiRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${API_KEY}`
      )
      const aqiData = await aqiRes.json()
      setAqi(aqiData.list[0])
    } catch (err) {
      setError(err.message)
      setWeather(null)
      setForecast([])
      setAqi(null)
    }
    setLoading(false)
  }

  const getBg = () => {
    if (!weather) return "from-indigo-900 via-blue-900 to-blue-700"
    const main = weather.weather[0].main.toLowerCase()
    if (main.includes("cloud")) return "from-gray-800 via-gray-700 to-gray-600"
    if (main.includes("rain")) return "from-blue-950 via-blue-900 to-gray-700"
    if (main.includes("snow")) return "from-blue-200 via-blue-100 to-white"
    if (main.includes("clear")) return "from-orange-500 via-pink-500 to-purple-700"
    if (main.includes("thunder")) return "from-gray-950 via-purple-950 to-gray-900"
    if (main.includes("fog")) return "from-gray-600 via-gray-500 to-gray-400"
    return "from-indigo-900 via-blue-900 to-blue-700"
  }

  const getIcon = (main) => {
    const m = main ? main.toLowerCase() : ""
    if (m.includes("cloud")) return <WiCloudy />
    if (m.includes("rain")) return <WiRain />
    if (m.includes("snow")) return <WiSnow />
    if (m.includes("thunder")) return <WiThunderstorm />
    if (m.includes("fog")) return <WiFog />
    return <WiDaySunny />
  }

  const getAqiLabel = (aqi) => {
    const labels = ["", "Good 🟢", "Fair 🟡", "Moderate 🟠", "Poor 🔴", "Very Poor ⚫"]
    return labels[aqi] || "Unknown"
  }

  const getRainChance = (item) => {
    return item.pop ? Math.round(item.pop * 100) : 0
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBg()} transition-all duration-1000 p-3 sm:p-4 md:p-6 lg:p-8`}>
      <div className="w-full max-w-2xl mx-auto">

        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <p className="text-white/60 text-xs sm:text-sm mb-1">
            {time.toLocaleDateString([], {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}
          </p>
          <p className="text-white/80 text-xl sm:text-2xl font-light mb-3 sm:mb-4">
            {time.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'})}
          </p>
          <div className="text-5xl sm:text-6xl md:text-7xl mb-2 sm:mb-3">🌤️</div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white drop-shadow-lg mb-2">
            Weather App
          </h1>
          <p className="text-white/60 text-sm sm:text-base">
            Real-time weather, forecasts & air quality
          </p>
        </div>

        {/* Search */}
        <div className="flex gap-2 sm:gap-3 mb-4 w-full">
          <input
            type="text"
            placeholder="Search city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && getWeather()}
            className="flex-1 p-3 sm:p-4 rounded-2xl bg-white/10 backdrop-blur-md text-white placeholder-white/40 border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/40 text-base sm:text-lg"
          />
          <button
            onClick={getWeather}
            className="bg-white text-blue-700 px-4 sm:px-6 rounded-2xl font-bold hover:bg-white/90 transition shadow-lg"
          >
            <FiSearch size={20} />
          </button>
        </div>

        {/* Unit Toggle + History */}
        <div className="flex flex-wrap justify-between items-center gap-2 mb-5 sm:mb-6">
          <div className="flex gap-2 flex-wrap">
            {history.map((h) => (
              <button
                key={h}
                onClick={() => { setCity(h); getWeather() }}
                className="bg-white/10 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full border border-white/20 hover:bg-white/20 transition"
              >
                {h}
              </button>
            ))}
          </div>
          <button
            onClick={() => setUnit(unit === "metric" ? "imperial" : "metric")}
            className="bg-white/10 backdrop-blur-md text-white px-3 sm:px-4 py-2 rounded-xl border border-white/20 hover:bg-white/20 transition text-sm font-medium"
          >
            {unit === "metric" ? "°C → °F" : "°F → °C"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-4xl sm:text-5xl mb-3">⏳</div>
            <p className="text-white text-base sm:text-lg">Fetching weather data...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 backdrop-blur-md rounded-2xl p-4 border border-red-400/30 mb-4 text-center">
            <p className="text-red-200 text-base sm:text-lg">❌ {error}</p>
          </div>
        )}

        {/* Current Weather */}
        {weather && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 sm:p-6 border border-white/20 mb-4 shadow-2xl">
            <div className="flex justify-between items-start gap-2">
              <div className="flex-1">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
                  {weather.name}, {weather.sys.country}
                </h2>
                <p className="text-white/70 capitalize mt-1 text-sm sm:text-base md:text-lg">
                  {weather.weather[0].description}
                </p>
                <p className="text-5xl sm:text-6xl md:text-7xl font-bold text-white mt-3 sm:mt-4">
                  {convertTemp(weather.main.temp)}{tempSymbol}
                </p>
                <p className="text-white/60 mt-1 text-sm sm:text-base">
                  Feels like {convertTemp(weather.main.feels_like)}{tempSymbol}
                </p>
              </div>
              <div className="text-6xl sm:text-7xl md:text-8xl text-white">
                {getIcon(weather.weather[0].main)}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mt-4 sm:mt-6">
              <div className="bg-white/10 rounded-2xl p-2 sm:p-3 text-center">
                <FiDroplet className="mx-auto text-blue-300 mb-1" size={18} />
                <p className="text-white font-bold text-sm sm:text-base">{weather.main.humidity}%</p>
                <p className="text-white/60 text-xs">Humidity</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-2 sm:p-3 text-center">
                <FiWind className="mx-auto text-blue-300 mb-1" size={18} />
                <p className="text-white font-bold text-sm sm:text-base">{weather.wind.speed} m/s</p>
                <p className="text-white/60 text-xs">Wind</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-2 sm:p-3 text-center">
                <FiEye className="mx-auto text-blue-300 mb-1" size={18} />
                <p className="text-white font-bold text-sm sm:text-base">{(weather.visibility / 1000).toFixed(1)} km</p>
                <p className="text-white/60 text-xs">Visibility</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-2 sm:p-3 text-center">
                <BsThermometerHalf className="mx-auto text-blue-300 mb-1" size={18} />
                <p className="text-white font-bold text-sm sm:text-base">{weather.main.pressure}</p>
                <p className="text-white/60 text-xs">hPa</p>
              </div>
            </div>
          </div>
        )}

        {/* Sunrise Sunset AQI */}
        {weather && (
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/20 text-center">
              <BsSunrise className="mx-auto text-yellow-300 mb-1 sm:mb-2" size={20} />
              <p className="text-white/60 text-xs mb-1">Sunrise</p>
              <p className="text-white font-bold text-xs sm:text-sm">
                {new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/20 text-center">
              <BsSunset className="mx-auto text-orange-300 mb-1 sm:mb-2" size={20} />
              <p className="text-white/60 text-xs mb-1">Sunset</p>
              <p className="text-white font-bold text-xs sm:text-sm">
                {new Date(weather.sys.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/20 text-center">
              <p className="text-white/60 text-xs mb-1">Air Quality</p>
              <p className="text-white font-bold text-xs sm:text-sm">
                {aqi ? getAqiLabel(aqi.main.aqi) : "—"}
              </p>
            </div>
          </div>
        )}

        {/* Min Max */}
        {weather && (
          <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/20 text-center">
              <p className="text-white/60 text-xs mb-1">Min Temp</p>
              <p className="text-blue-300 font-bold text-lg sm:text-xl">
                {convertTemp(weather.main.temp_min)}{tempSymbol}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/20 text-center">
              <p className="text-white/60 text-xs mb-1">Max Temp</p>
              <p className="text-orange-300 font-bold text-lg sm:text-xl">
                {convertTemp(weather.main.temp_max)}{tempSymbol}
              </p>
            </div>
          </div>
        )}

        {/* 5-Day Forecast */}
        {forecast.length > 0 && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 sm:p-6 border border-white/20 shadow-2xl">
            <h3 className="text-white font-bold text-base sm:text-xl mb-3 sm:mb-4">📅 5-Day Forecast</h3>
            <div className="grid grid-cols-5 gap-1 sm:gap-2">
              {forecast.map((day, i) => (
                <div key={i} className="bg-white/10 rounded-2xl p-2 sm:p-3 text-center">
                  <p className="text-white/60 text-xs mb-1">
                    {new Date(day.dt * 1000).toLocaleDateString([], {weekday: 'short'})}
                  </p>
                  <div className="text-xl sm:text-2xl my-1">
                    {getIcon(day.weather[0].main)}
                  </div>
                  <p className="text-white font-bold text-xs sm:text-sm">
                    {convertTemp(day.main.temp)}{tempSymbol}
                  </p>
                  <p className="text-blue-300 text-xs mt-1">
                    💧{getRainChance(day)}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default App
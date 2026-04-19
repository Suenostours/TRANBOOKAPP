import { useLocation } from "wouter";

const DASHBOARDS = [
  {
    role: "👤 Customer",
    color: "bg-blue-500",
    links: [
      { label: "Customer Dashboard", path: "/dashboard" },
      { label: "Search (Marrakech → Agadir)", path: "/search?from=Marrakech&to=Agadir&date=2026-05-15&passengers=2" },
    ],
  },
  {
    role: "🏢 Company (Transport)",
    color: "bg-green-500",
    links: [
      { label: "Company Dashboard", path: "/company" },
      { label: "Vehicles", path: "/company/vehicles" },
      { label: "Drivers", path: "/company/drivers" },
      { label: "Routes & Pricing", path: "/company/routes" },
      { label: "Bookings", path: "/company/bookings" },
      { label: "Wallet & Earnings", path: "/company/wallet" },
      { label: "Calendar", path: "/company/calendar" },
    ],
  },
  {
    role: "🚗 Driver",
    color: "bg-purple-500",
    links: [
      { label: "Driver Dashboard", path: "/driver" },
      { label: "Expenses", path: "/driver/expenses" },
    ],
  },
  {
    role: "⚙️ Admin",
    color: "bg-red-500",
    links: [
      { label: "Admin Dashboard", path: "/admin" },
      { label: "Companies (approve/ban)", path: "/admin/companies" },
      { label: "All Bookings", path: "/admin/bookings" },
      { label: "Drivers", path: "/admin/drivers" },
      { label: "Users", path: "/admin/users" },
      { label: "Payments", path: "/admin/payments" },
      { label: "Analytics", path: "/admin/analytics" },
      { label: "Settings", path: "/admin/settings" },
    ],
  },
];

const ACCOUNTS = [
  { email: "admin@transbook.ma",    role: "Admin",    color: "text-red-600 bg-red-50 border-red-200" },
  { email: "company@transbook.ma",  role: "Company",  color: "text-green-600 bg-green-50 border-green-200" },
  { email: "driver@transbook.ma",   role: "Driver",   color: "text-purple-600 bg-purple-50 border-purple-200" },
  { email: "customer@transbook.ma", role: "Customer", color: "text-blue-600 bg-blue-50 border-blue-200" },
];

export default function DemoAccess() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-medium mb-4 border border-yellow-200">
            🔧 Developer Demo — All Dashboards
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">TransportBook</h1>
          <p className="text-gray-500 mb-4">Navigate directly to any dashboard without login</p>
          <button onClick={() => setLocation("/")} className="text-sm text-blue-600 underline hover:text-blue-800">
            ← Back to Homepage
          </button>
        </div>

        {/* Test accounts */}
        <div className="bg-white rounded-2xl shadow-sm border p-5 mb-6">
          <h2 className="font-bold text-gray-900 mb-3">🔑 Test Accounts — password: <code className="bg-gray-100 px-2 py-0.5 rounded text-sm">password123</code></h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {ACCOUNTS.map(acc => (
              <button key={acc.email} onClick={() => setLocation("/login")}
                className={`p-3 rounded-xl border text-left hover:opacity-80 transition-opacity ${acc.color}`}>
                <p className="font-semibold text-sm">{acc.role}</p>
                <p className="text-xs mt-0.5 opacity-80">{acc.email}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DASHBOARDS.map((section) => (
            <div key={section.role} className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <div className={`${section.color} px-5 py-3`}>
                <h2 className="text-white font-bold text-lg">{section.role}</h2>
              </div>
              <div className="p-3 space-y-1">
                {section.links.map((link) => (
                  <button key={link.path} onClick={() => setLocation(link.path)}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors flex items-center justify-between group">
                    <span>{link.label}</span>
                    <span className="text-gray-300 group-hover:text-gray-400 text-xs font-mono truncate ml-2 max-w-[140px]">{link.path}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

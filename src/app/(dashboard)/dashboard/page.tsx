import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Bus, IndianRupee, TrendingUp, Ticket } from "lucide-react"
import { getDashboardData } from "@/app/actions/dashboard"
import { RecentBookingsClient } from "./recent-bookings-client"

export const dynamic = "force-dynamic"
export const revalidate = 0; // Disable caching for realtime dashboard


export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-neutral-500 mt-1">Welcome back. Here is what is happening today.</p>
      </div>

      <div id="tour-stats" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        <Card className="border-neutral-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Revenue</CardTitle>
            <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹ {data.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
              Live updates
            </p>
          </CardContent>
        </Card>

        <Card className="border-neutral-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Tickets Booked</CardTitle>
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.ticketsBooked}</div>
            <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
              Total seats sold
            </p>
          </CardContent>
        </Card>

        <Card className="border-neutral-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Active Fleet</CardTitle>
            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
              <Bus className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.totalBuses} Buses</div>
            <p className="text-xs text-neutral-500 mt-1">
              Currently operational
            </p>
          </CardContent>
        </Card>

        <Card className="border-neutral-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Seat Occupancy</CardTitle>
            <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">Health</div>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Growing platform
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentBookingsClient recentBookings={data.recentBookings} />
        </div>
        
        <div className="lg:col-span-1">
          <Card className="border-neutral-200 h-full">
            <CardHeader>
              <CardTitle>Today's Trip Departures</CardTitle>
              <CardDescription>Upcoming trips departing soon.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.upcomingTrips.length === 0 ? (
                <div className="text-center py-4 text-neutral-500">No trips generated for today. Check Booking page to auto-generate or create manually via DB.</div>
              ) : data.upcomingTrips.map((trip: any, i: number) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
                  <div className="text-center font-bold text-indigo-600 bg-indigo-100 px-3 py-2 rounded-md">
                    {trip.route.departure_time?.substring(0, 5)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-neutral-900 dark:text-neutral-100">
                      {trip.route.source_city} → {trip.route.destination_city}
                    </p>
                    <p className="text-xs text-neutral-500">Bus: {trip.bus.bus_number}</p>
                  </div>
                  <div className="text-right text-xs font-medium text-neutral-600 border-l pl-3 border-neutral-200">
                    <p>Total</p>
                    <p className="text-indigo-600">{trip.bus.total_seats}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

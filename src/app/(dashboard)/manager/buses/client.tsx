"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { addBus, deleteBus } from "@/app/actions/buses"
import { toast } from "sonner"

export function BusesClient({ initialBuses, routes }: { initialBuses: any[], routes: any[] }) {
  const [buses, setBuses] = useState(initialBuses)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleAddBus(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    try {
      await addBus(formData)
      toast.success("Bus added successfully!")
      setIsDialogOpen(false)
      // Hard refresh to get updated server data
      window.location.reload()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this bus?")) return
    try {
      await deleteBus(id)
      toast.success("Bus deleted!")
      window.location.reload()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const activeCount = buses.length // Mapped dynamically
  const inMaintenance = 0 // Mock for now

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Fleet Manager</h1>
          <p className="text-neutral-500 mt-1">Manage your buses, seating layouts, and fleet status.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> Add New Bus
            </Button>
          }>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Bus</DialogTitle>
              <DialogDescription>Enter the details of the new bus to add it to your fleet.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddBus} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bus_number">Bus Number Plate</Label>
                  <Input id="bus_number" name="bus_number" placeholder="MH12 AB 1234" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bus_name">Bus Name/Model</Label>
                  <Input id="bus_name" name="bus_name" placeholder="Volvo B11R Sleeper" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="seat_layout">Seat Layout</Label>
                  <Input id="seat_layout" name="seat_layout" placeholder="2+1 Sleeper" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total_seats">Total Seats</Label>
                  <Input id="total_seats" name="total_seats" type="number" placeholder="30" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="route_id">Assign to Route</Label>
                <select
                  id="route_id"
                  name="route_id"
                  className="flex h-10 w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-950 dark:ring-offset-neutral-950 dark:focus-visible:ring-neutral-300"
                  required
                >
                  <option value="">Select a route</option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.route_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="departure_time">Departure Time</Label>
                  <Input id="departure_time" name="departure_time" type="time" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="arrival_time">Arrival Time</Label>
                  <Input id="arrival_time" name="arrival_time" type="time" required />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {isSubmitting ? "Adding..." : "Add Bus"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-neutral-200 shadow-sm dark:border-neutral-800">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Active Fleet ({buses.length})</CardTitle>
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
              <Input
                type="search"
                placeholder="Search buses by number..."
                className="pl-8 bg-neutral-50 border-neutral-200 focus-visible:ring-blue-500"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
            <Table>
              <TableHeader className="bg-neutral-50 dark:bg-neutral-900">
                <TableRow>
                  <TableHead className="w-[100px] text-neutral-600">ID</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Bus Number</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Bus Name/Model</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Assigned Route</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Timing</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Seat Layout</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Seats</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Status</TableHead>
                  <TableHead className="text-right font-semibold text-neutral-600">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-neutral-500">
                      No buses found. Please add a bus or check your MongoDB connection.
                    </TableCell>
                  </TableRow>
                ) : buses.map((bus) => (
                  <TableRow key={bus.id} className="group hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors">
                    <TableCell className="font-medium text-xs">{bus.id.substring(0, 8)}...</TableCell>
                    <TableCell className="font-mono text-neutral-900 dark:text-neutral-200">{bus.bus_number}</TableCell>
                    <TableCell>{bus.bus_name}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
                        {bus.route_name || "Unassigned"}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-neutral-700 dark:text-neutral-300">
                      <div className="text-sm">
                        <span className="font-medium text-neutral-900 dark:text-neutral-200">{bus.departure_time ? bus.departure_time.substring(0, 5) : "N/A"}</span>
                        {bus.arrival_time && (
                          <>
                            <span className="text-neutral-400 mx-1">→</span>
                            <span className="text-neutral-600 dark:text-neutral-400">{bus.arrival_time.substring(0, 5)}</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{bus.seat_layout}</TableCell>
                    <TableCell>{bus.total_seats}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300`}>
                        Active
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-red-600" onClick={() => handleDelete(bus.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <Card className="border-neutral-200 bg-emerald-50 dark:bg-emerald-900/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Total Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">{activeCount}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200 bg-amber-50 dark:bg-amber-900/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-400">In Maintenance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900 dark:text-amber-100">{inMaintenance}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200 bg-blue-50 dark:bg-blue-900/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-400">Total Fleet Size</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100">{activeCount + inMaintenance}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

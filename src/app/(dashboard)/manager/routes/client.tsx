"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { addRoute, deleteRoute } from "@/app/actions/routes"
import { toast } from "sonner"

export function RoutesClient({ initialRoutes }: { initialRoutes: any[] }) {
  const [routes, setRoutes] = useState(initialRoutes)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleAddRoute(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    try {
      await addRoute(formData)
      toast.success("Route added successfully!")
      setIsDialogOpen(false)
      window.location.reload()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this route?")) return
    try {
      await deleteRoute(id)
      toast.success("Route deleted!")
      window.location.reload()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Route Manager</h1>
          <p className="text-neutral-500 mt-1">Manage your bus routes, schedules, and pricing operations.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> Add New Route
            </Button>
          }>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Route</DialogTitle>
              <DialogDescription>Define a new route endpoint with schedules and pricing.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddRoute} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="route_name">Route Name</Label>
                <Input id="route_name" name="route_name" placeholder="Mumbai Express" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="source_city">Source</Label>
                  <Input id="source_city" name="source_city" placeholder="Pune" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination_city">Destination</Label>
                  <Input id="destination_city" name="destination_city" placeholder="Mumbai" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input id="duration" name="duration" placeholder="3h 30m" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fare">Base Fare (₹)</Label>
                  <Input id="fare" name="fare" type="number" placeholder="500" required />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {isSubmitting ? "Adding..." : "Save Route"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-neutral-200 shadow-sm dark:border-neutral-800">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Active Routes ({routes.length})</CardTitle>
            <div className="relative w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
              <Input
                type="search"
                placeholder="Search routes by city..."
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
                  <TableHead className="font-semibold text-neutral-600">Route Name</TableHead>
                  <TableHead className="font-semibold text-neutral-600">From</TableHead>
                  <TableHead className="font-semibold text-neutral-600">To</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Duration</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Fare</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Days</TableHead>
                  <TableHead className="text-right font-semibold text-neutral-600">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {routes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-neutral-500">
                      No routes found. Please add a route.
                    </TableCell>
                  </TableRow>
                ) : routes.map((route) => (
                  <TableRow key={route.id} className="group hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors">
                    <TableCell className="font-medium text-xs">{route.id.substring(0, 8)}...</TableCell>
                    <TableCell>{route.route_name}</TableCell>
                    <TableCell>{route.source_city}</TableCell>
                    <TableCell>{route.destination_city}</TableCell>
                    <TableCell className="font-medium text-neutral-700 dark:text-neutral-300">
                       {route.duration}
                     </TableCell>
                     <TableCell className="font-medium text-emerald-600 dark:text-emerald-400">₹ {route.fare}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        {route.days_of_operation.length === 7 ? 'Daily' : route.days_of_operation.join(', ')}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-red-600" onClick={() => handleDelete(route.id)}>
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
      
      {/* Route Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <Card className="border-neutral-200 bg-emerald-50 dark:bg-emerald-900/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Total Active Routes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">{routes.length}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

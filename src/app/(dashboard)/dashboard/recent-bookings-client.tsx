"use client"

import { useState, useEffect, useTransition } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Printer, Ticket, Bus, Eye, CalendarDays, Loader2 } from "lucide-react"
import { getBookingsByDate } from "@/app/actions/dashboard"

interface RecentBookingsClientProps {
  recentBookings: any[]
}

export function RecentBookingsClient({ recentBookings: initialBookings }: RecentBookingsClientProps) {
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null)
  const [bookings, setBookings] = useState<any[]>(initialBookings)
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split("T")[0]
  })
  const [isPending, startTransition] = useTransition()

  // Fetch bookings when date changes
  useEffect(() => {
    startTransition(async () => {
      const data = await getBookingsByDate(selectedDate)
      setBookings(data)
    })
  }, [selectedDate])

  return (
    <>
      <Card id="tour-bookings" className="border-neutral-200 h-full shadow-sm dark:border-neutral-800">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="text-lg font-semibold">Bookings</CardTitle>
              <p className="text-sm text-neutral-500 mt-0.5">
                {isPending ? "Loading..." : `${bookings.length} booking${bookings.length !== 1 ? "s" : ""} found`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-neutral-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-neutral-200 dark:border-neutral-700 rounded-md px-3 py-1.5 text-sm bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
            <Table>
              <TableHeader className="bg-neutral-50 dark:bg-neutral-900">
                <TableRow>
                  <TableHead className="font-semibold text-neutral-600">Booking ID</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Passenger</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Route</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Seat</TableHead>
                  <TableHead className="font-semibold text-neutral-600">Status</TableHead>
                  <TableHead className="font-semibold text-neutral-600 text-right">Amount</TableHead>
                  <TableHead className="font-semibold text-neutral-600 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-neutral-500">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading bookings...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : bookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-neutral-500">No bookings found for this date.</TableCell>
                  </TableRow>
                ) : bookings.map((booking: any, index: number) => (
                  <TableRow key={booking.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors">
                    <TableCell className="font-medium text-xs font-mono">{booking.booking_ref}</TableCell>
                    <TableCell>{booking.passenger_name}</TableCell>
                    <TableCell>{booking.trip?.route?.source_city} → {booking.trip?.route?.destination_city}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
                        {booking.seat_number}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' :
                        booking.status === 'pending' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400' :
                        'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400'
                      }`}>
                        {booking.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-medium">₹ {booking.fare_paid}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        id={index === 0 ? "tour-ticket-btn" : undefined}
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedBooking(booking)}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/30 flex items-center gap-1.5 ml-auto cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-xs">Ticket</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <DialogContent className="sm:max-w-md print:max-w-full print:w-full print:border-none print:shadow-none print:m-0">
          <DialogHeader className="print:hidden">
            <DialogTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5 text-indigo-600" /> Ticket Preview
            </DialogTitle>
            <DialogDescription>Verify passenger voucher details and print counter copy.</DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="ticket-printable bg-white p-5 rounded-xl border border-neutral-200 shadow-sm relative overflow-hidden text-neutral-900">
              {/* Header */}
              <div className="receipt-header text-center border-b border-dashed border-neutral-300 pb-3 mb-3">
                <h2 className="text-lg font-bold text-neutral-900">StreamlineBus Agency</h2>
                <p className="text-[10px] text-neutral-500 uppercase tracking-wide">Bus Ticket</p>
              </div>

              {/* Booking ID */}
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Booking ID</span>
                <span className="font-mono font-bold">{selectedBooking.booking_ref}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Date</span>
                <span className="font-semibold">{selectedBooking.trip_date}</span>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Passenger Info */}
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Passenger</span>
                <span className="font-semibold">{selectedBooking.passenger_name || "N/A"}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Phone</span>
                <span>{selectedBooking.passenger_phone || "--"}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Age/Gender</span>
                <span>{selectedBooking.passenger_age || "--"} yrs / {selectedBooking.passenger_gender || "--"}</span>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Route */}
              <div className="receipt-route text-center py-2">
                <p className="text-sm font-bold text-neutral-900">
                  {selectedBooking.trip?.route?.source_city} → {selectedBooking.trip?.route?.destination_city}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Dep: {selectedBooking.trip?.route?.departure_time?.substring(0, 5) || "--:--"} 
                  {" • "}
                  Arr: {selectedBooking.trip?.route?.arrival_time?.substring(0, 5) || "--:--"}
                </p>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Seat & Fare */}
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Seat No.</span>
                <span className="font-bold text-sm">{selectedBooking.seat_number}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Fare Paid</span>
                <span className="font-bold text-sm">₹ {selectedBooking.fare_paid.toFixed(2)}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Status</span>
                <span className="font-semibold uppercase">{selectedBooking.status}</span>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Footer */}
              <div className="receipt-header text-center pt-1">
                <p className="text-[10px] text-neutral-400">Thank you for travelling with us!</p>
                <p className="text-[9px] text-neutral-400 mt-0.5">*** Have a safe journey ***</p>
              </div>
            </div>
          )}

          <DialogFooter className="print:hidden space-x-2">
            <Button variant="outline" onClick={() => setSelectedBooking(null)}>Close</Button>
            <Button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
              <Printer className="w-4 h-4" /> Print Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

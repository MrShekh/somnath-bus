"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Bus, MapPin, Calendar, CheckCircle2, Ticket, Loader2 } from "lucide-react"
import { searchTrips, getSeatsForTrip } from "@/app/actions/trips"
import { bookTickets } from "@/app/actions/bookings"
import { toast } from "sonner"

// Generate layout based on the bus layout configuration strings e.g. "2+2 Seater"
const generateSeats = (totalSeats: number, bookedSeats: any[], layoutStr: string = "2+2") => {
  const seats = []
  
  // Example for simple parsing. In prod, use advanced layout generator
  const isSleeper = layoutStr.toLowerCase().includes("sleeper")
  
  // Standardizing layout matrix to 4 wide mostly unless it's 2+1
  const cols = layoutStr.includes("2+1") ? 3 : 4;
  
  for (let i = 1; i <= totalSeats; i++) {
    const row = Math.ceil(i / cols);
    const colId = i % cols === 1 ? 'A' : (i % cols === 2 ? 'B' : (i % cols === 3 ? 'C' : 'D'));
    const seatId = `${colId}${row}`;
    
    // Check if booked
    const booking = bookedSeats.find(b => b.seat_number === seatId);
    
    seats.push({ 
      id: seatId, 
      row: row, 
      col: i % cols || cols, // 1, 2, 3, 4
      status: booking ? "booked" : "available", 
      passenger: booking ? booking.passenger_name : "" 
    })
  }
  return seats;
}

export function BookingClient({ routes }: { routes: any[] }) {
  const [selectedRoute, setSelectedRoute] = useState("")
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTrip, setSelectedTrip] = useState<any>(null)
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [seats, setSeats] = useState<any[]>([])
  const [trips, setTrips] = useState<any[]>([])
  
  const [bookingStep, setBookingStep] = useState(1) // 1: Search, 2: Select Seat & Fill Details, 3: Success Modal
  const [showTicketModal, setShowTicketModal] = useState(false)
  
  const [isLoading, setIsLoading] = useState(false)
  const [isBooking, setIsBooking] = useState(false)

  // Passenger Details
  const [passengerName, setPassengerName] = useState("")
  const [passengerPhone, setPassengerPhone] = useState("")
  const [passengerAge, setPassengerAge] = useState("")
  const [passengerGender, setPassengerGender] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("UPI")
  
  const [bookingRefId, setBookingRefId] = useState("")

  const handleSearchTrips = async () => {
    if (selectedRoute && selectedDate) {
      setIsLoading(true)
      try {
        const matchingTrips = await searchTrips(selectedRoute, selectedDate)
        setTrips(matchingTrips)
        setBookingStep(2)
        setSelectedTrip(null)
      } catch (error) {
        toast.error("Error finding trips")
      } finally {
        setIsLoading(false)
      }
    } else {
      toast.error("Please select a route and date")
    }
  }

  const handleSelectTrip = async (trip: any) => {
    setSelectedTrip(trip)
    setSelectedSeats([])
    const booked = await getSeatsForTrip(trip.id)
    setSeats(generateSeats(trip.bus.total_seats, booked, trip.bus.seat_layout))
  }

  const handleBookTicket = async () => {
    if (!passengerName || !passengerPhone || !passengerAge) {
      toast.error("Please fill all primary passenger details")
      return;
    }
    
    setIsBooking(true)
    try {
      const result = await bookTickets({
        tripId: selectedTrip.id,
        seats: selectedSeats,
        passengerName,
        passengerPhone,
        passengerAge: parseInt(passengerAge),
        passengerGender,
        paymentMethod,
        farePerSeat: selectedTrip.route.fare,
      })
      
      setBookingRefId(result.bookingRef)
      setShowTicketModal(true)
      
      // Cleanup for next booking
      setPassengerName("")
      setPassengerPhone("")
      setPassengerAge("")
      setSelectedSeats([])
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsBooking(false)
    }
  }

  const toggleSeatSelection = (seatId: string) => {
    setSelectedSeats(prev => 
      prev.includes(seatId) 
        ? prev.filter(id => id !== seatId) 
        : [...prev, seatId]
    )
  }

  const farePerSeat = selectedTrip?.route?.fare || 0;
  const totalFare = selectedSeats.length * farePerSeat;

  // Render logic for seat matrix columns
  const cols = selectedTrip?.bus?.seat_layout?.includes("2+1") ? 3 : 4;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Ticket Booking</h1>
        <p className="text-neutral-500 mt-1">Book tickets, select seats, and print counter receipts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Trip Selection & Passenger Details */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-neutral-200">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-blue-600" /> Trip Selection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="route">Select Route</Label>
                <Select value={selectedRoute} onValueChange={(v) => setSelectedRoute(v || "")}>
                  <SelectTrigger id="route">
                    <SelectValue placeholder="Choose a route" />
                  </SelectTrigger>
                  <SelectContent>
                    {routes.map(r => (
                      <SelectItem key={r.id} value={r.id}>{r.route_name}</SelectItem>
                    ))}
                    {routes.length === 0 && <SelectItem value="" disabled>No routes configured</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Journey Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
                  <Input 
                    id="date" 
                    type="date" 
                    className="pl-9" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>
              <Button 
                className="w-full bg-neutral-900 hover:bg-neutral-800 text-white" 
                onClick={handleSearchTrips}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                Search Available Trips
              </Button>
            </CardContent>
          </Card>

          {bookingStep >= 2 && (
            <Card className="border-neutral-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bus className="h-5 w-5 text-indigo-600" /> Available Trips
                </CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {trips.length === 0 ? (
                    <div className="p-4 text-sm text-neutral-500 text-center">No trips found.</div>
                  ) : trips.map(trip => (
                    <div 
                      key={trip.id} 
                      className={`p-4 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors ${selectedTrip?.id === trip.id ? 'bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'}`}
                      onClick={() => handleSelectTrip(trip)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-neutral-900 dark:text-neutral-100">{trip.route.departure_time.substring(0, 5)}</p>
                          <p className="text-xs text-neutral-500">Bus: {trip.bus.bus_number}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-emerald-600">Route Fare: ₹ {trip.route.fare}</p>
                          <p className="text-xs text-neutral-500">{trip.bus.total_seats} Total Seats</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Seat Selection & Booking Details */}
        <div className="lg:col-span-2">
          {bookingStep >= 2 && selectedTrip ? (
            <Card className="border-neutral-200 h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="border-b border-neutral-100 dark:border-neutral-800 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Seat Layout & Passenger Details</CardTitle>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-emerald-500" /> Available</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-red-500" /> Booked</span>
                    <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm border-2 border-indigo-600 bg-indigo-100" /> Selected</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Bus Layout Visualization */}
                  <div className="w-full md:w-1/3 flex justify-center">
                    <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-4 rounded-[2rem] shadow-sm relative">
                      {/* Driver Area */}
                      <div className="mb-6 pb-4 border-b-2 border-neutral-100 dark:border-neutral-800 flex justify-end pr-2">
                        <div className="w-8 h-8 border-2 border-neutral-300 rounded-full flex items-center justify-center">
                          <div className="w-4 h-4 bg-neutral-200 rounded-full" />
                        </div>
                      </div>
                      
                      {/* Seats Grid */}
                      <div className="grid gap-y-3" style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
                        {Array.from({ length: Math.ceil(selectedTrip.bus.total_seats / cols) }).map((_, rowIdx) => (
                          <div key={rowIdx} className="contents">
                            {/* Left Side */}
                            {seats.filter(s => s.row === rowIdx + 1 && s.col <= (cols === 3 ? 1 : 2)).map((seat) => (
                              <Tooltip key={seat.id}>
                                <TooltipTrigger
                                    onClick={() => seat.status === 'available' && toggleSeatSelection(seat.id)}
                                    disabled={seat.status !== 'available'}
                                    className={`w-8 h-8 m-1 rounded-sm flex items-center justify-center text-[10px] font-bold transition-all
                                      ${seat.status === 'available' && !selectedSeats.includes(seat.id) ? 'bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-200' : ''}
                                      ${seat.status === 'booked' ? 'bg-red-500 text-white cursor-not-allowed opacity-80' : ''}
                                      ${seat.status === 'blocked' ? 'bg-neutral-300 dark:bg-neutral-700 text-neutral-500 cursor-not-allowed' : ''}
                                      ${selectedSeats.includes(seat.id) ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 shadow-md transform scale-110' : ''}
                                    `}
                                >
                                  {seat.id}
                                </TooltipTrigger>
                                {seat.status === 'booked' && (
                                  <TooltipContent>
                                    <p>Booked: {seat.passenger}</p>
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            ))}
                            
                            {/* Spacer for aisle */}
                            <div className="w-6" />
                            
                            {/* Right Side */}
                            {seats.filter(s => s.row === rowIdx + 1 && s.col > (cols === 3 ? 1 : 2)).map((seat) => (
                              <Tooltip key={seat.id}>
                                <TooltipTrigger
                                    onClick={() => seat.status === 'available' && toggleSeatSelection(seat.id)}
                                    disabled={seat.status !== 'available'}
                                    className={`w-8 h-8 m-1 rounded-sm flex items-center justify-center text-[10px] font-bold transition-all
                                      ${seat.status === 'available' && !selectedSeats.includes(seat.id) ? 'bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-200' : ''}
                                      ${seat.status === 'booked' ? 'bg-red-500 text-white cursor-not-allowed opacity-80' : ''}
                                      ${seat.status === 'blocked' ? 'bg-neutral-300 dark:bg-neutral-700 text-neutral-500 cursor-not-allowed' : ''}
                                      ${selectedSeats.includes(seat.id) ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 shadow-md transform scale-110' : ''}
                                    `}
                                >
                                  {seat.id}
                                </TooltipTrigger>
                                {seat.status === 'booked' && (
                                  <TooltipContent>
                                    <p>Booked: {seat.passenger}</p>
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* ... same Form Area as before ... */}
                  <div className="w-full md:w-2/3 space-y-6">
                    {selectedSeats.length > 0 ? (
                      <div className="space-y-5 animate-in fade-in">
                        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Selected Seats ({selectedSeats.length})</p>
                              <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-300">
                                {selectedSeats.join(', ')}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Total Fare</p>
                              <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-300">₹ {totalFare}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="font-semibold text-neutral-800 dark:text-neutral-200 border-b pb-2">Primary Passenger Information</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 col-span-2">
                              <Label htmlFor="p_name">Full Name</Label>
                              <Input id="p_name" placeholder="John Doe" value={passengerName} onChange={e => setPassengerName(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="p_phone">Phone Number</Label>
                              <Input id="p_phone" placeholder="+91 9876543210" value={passengerPhone} onChange={e => setPassengerPhone(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="p_age">Age</Label>
                              <Input id="p_age" type="number" placeholder="28" value={passengerAge} onChange={e => setPassengerAge(e.target.value)} required />
                            </div>
                            <div className="space-y-2 col-span-2">
                              <Label htmlFor="p_gender">Gender</Label>
                              <Select value={passengerGender} onValueChange={(v) => setPassengerGender(v || "")}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Gender" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Male">Male</SelectItem>
                                  <SelectItem value="Female">Female</SelectItem>
                                  <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="font-semibold text-neutral-800 dark:text-neutral-200 border-b pb-2">Payment Details</h3>
                          <div className="grid grid-cols-3 gap-2">
                            {["Cash", "UPI", "Card"].map(method => (
                              <div 
                                key={method}
                                onClick={() => setPaymentMethod(method)}
                                className={`p-3 text-center rounded border cursor-pointer transition-colors text-sm font-medium
                                  ${paymentMethod === method ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-600'}`}
                              >
                                {method}
                              </div>
                            ))}
                          </div>
                          {paymentMethod === 'UPI' && (
                            <div className="space-y-2">
                              <Label htmlFor="upi_ref">UPI Reference Number (Optional)</Label>
                              <Input id="upi_ref" placeholder="Enter 12 digit UTR" />
                            </div>
                          )}
                        </div>

                        <Button 
                          className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700 text-white" 
                          onClick={handleBookTicket}
                          disabled={isBooking}
                        >
                          {isBooking ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                          Confirm & Generate Ticket
                        </Button>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-neutral-50 dark:bg-neutral-900/30 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 min-h-[300px]">
                        <div className="w-16 h-16 bg-white dark:bg-neutral-900 rounded-full flex items-center justify-center mb-4 shadow-sm border border-neutral-100">
                          <Bus className="h-8 w-8 text-neutral-400" />
                        </div>
                        <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100">No Seats Selected</h3>
                        <p className="text-neutral-500 mt-2 max-w-sm">Please select available (green) seats from the layout to proceed with passenger details.</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex items-center justify-center bg-neutral-50 dark:bg-neutral-900/50 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 min-h-[400px]">
              <div className="text-center text-neutral-500">
                <MapPin className="h-8 w-8 mx-auto mb-3 opacity-50" />
                <p>Search and select a trip to view bus layout</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="sm:max-w-md print:max-w-full print:w-full print:border-none print:shadow-none print:m-0">
          <DialogHeader className="print:hidden">
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Booking Confirmed ({bookingRefId})
            </DialogTitle>
          </DialogHeader>
          
          {selectedTrip && (
            <div className="ticket-printable bg-white p-5 rounded-xl border border-neutral-200 shadow-sm relative overflow-hidden text-neutral-900">
              {/* Header */}
              <div className="receipt-header text-center border-b border-dashed border-neutral-300 pb-3 mb-3">
                <h2 className="text-lg font-bold text-neutral-900">StreamlineBus Agency</h2>
                <p className="text-[10px] text-neutral-500 uppercase tracking-wide">Bus Ticket</p>
              </div>

              {/* Booking ID */}
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Booking ID</span>
                <span className="font-mono font-bold">{bookingRefId}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Date</span>
                <span className="font-semibold">{selectedTrip.trip_date}</span>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Passenger Info */}
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Passenger</span>
                <span className="font-semibold">{passengerName || "N/A"}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Phone</span>
                <span>{passengerPhone || "--"}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Age/Gender</span>
                <span>{passengerAge || "--"} yrs / {passengerGender || "--"}</span>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Route */}
              <div className="receipt-route text-center py-2">
                <p className="text-sm font-bold text-neutral-900">
                  {selectedTrip.route.source_city} → {selectedTrip.route.destination_city}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Dep: {selectedTrip.route.departure_time?.substring(0, 5) || "--:--"}
                  {" • "}
                  Arr: {selectedTrip.route.arrival_time?.substring(0, 5) || "--:--"}
                </p>
              </div>

              <div className="receipt-divider border-t border-dashed border-neutral-300 my-2" />

              {/* Seat & Fare */}
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Seat(s)</span>
                <span className="font-bold text-sm">{selectedSeats.join(', ')}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Fare Paid</span>
                <span className="font-bold text-sm">₹ {totalFare.toFixed(2)}</span>
              </div>
              <div className="receipt-row flex justify-between text-xs mb-1">
                <span className="text-neutral-500">Payment</span>
                <span className="font-semibold uppercase">{paymentMethod}</span>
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
            <Button variant="outline" onClick={() => setShowTicketModal(false)}>Close</Button>
            <Button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
              <Ticket className="w-4 h-4" /> Print Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

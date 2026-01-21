const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Booking Backend API is running");
});

const services = {
  theatre: {
    id: 1,
    name: "Private Theatre Booking",
    duration: 120,
    price: 1999,
  },
  salon: {
    id: 2,
    name: "Salon Appointment",
    duration: 60,
    price: 499,
  },
};

let bookings = [];


// 1️⃣ GET SERVICE
app.get("/api/services/:key", (req, res) => {
  const service = services[req.params.key];
  if (!service) {
    return res.status(404).json({ error: "Service not found" });
  }
  res.json(service);
});


// 2️⃣ GET AVAILABILITY
app.get("/api/availability", (req, res) => {
  const { serviceId, date } = req.query;

  const allSlots = ["10:00", "11:00", "13:00", "15:00"];

  const bookedSlots = bookings
    .filter(
      (b) => b.serviceId == serviceId && b.date === date
    )
    .map((b) => b.time);

  const availableSlots = allSlots.filter(
    (slot) => !bookedSlots.includes(slot)
  );

  res.json({ availableSlots });
});


// 3️⃣ CREATE BOOKING
app.post("/api/bookings", (req, res) => {
  const { serviceId, date, time, name, phone, email } = req.body;

  const alreadyBooked = bookings.find(
    (b) =>
      b.serviceId == serviceId &&
      b.date === date &&
      b.time === time
  );

  if (alreadyBooked) {
    return res.status(400).json({
      error: "Slot already booked",
    });
  }

  const booking = {
    id: "BK" + Date.now(),
    serviceId,
    date,
    time,
    name,
    phone,
    email,
  };

  bookings.push(booking);

  res.json({
    bookingId: booking.id,
    status: "confirmed",
  });
});


// 4️⃣ GET BOOKINGS
app.get("/api/my-bookings", (req, res) => {
  const { phone } = req.query;
  const userBookings = bookings.filter(
    (b) => b.phone === phone
  );
  res.json(userBookings);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});


import { demoBorrower } from "./borrowers.js";
import mongoose from "mongoose";
import { local } from "./db.js";
import app, { Equipment } from "./app.js";
const db = process.env.MONGODB_URI ? null : await local();
await mongoose.connect(process.env.MONGODB_URI || db.getUri("labledger"));
await Equipment.init();
if (process.env.SEED !== "false" && !(await Equipment.exists({}))) {
  const names = [
    "ESP32 Development Board",
    "Raspberry Pi 4 Model B",
    "Arduino Uno R3",
    "Ultrasonic Sensor HC-SR04",
    "Digital Multimeter",
    "Raspberry Pi Pico",
    "DHT22 Sensor",
    "Breadboard Kit",
  ];
  const date = (n) => new Date(Date.now() + 86400000 * n);
  await Equipment.insertMany(
    Array.from({ length: 24 }, (_, i) => {
      const j = i % 8;
      const borrower = demoBorrower();
      return {
        name: names[j],
        assetTag:
          ["ESP", "RPI", "ARD", "ULT", "DMM", "PIC", "DHT", "BRD"][j] +
          "-" +
          String(Math.floor(i / 8) + (j ? 1 : 2)).padStart(3, "0"),
        category: [
          "Microcontroller",
          "Single-board computer",
          "Microcontroller",
          "Sensor",
          "Test equipment",
          "Microcontroller",
          "Sensor",
          "Prototyping",
        ][j],
        currentLoan:
          i % 3 === 1
            ? {
                borrower,
                checkedOutAt: date(-2),
                dueDate: date(3 + (i % 7))
                  .toISOString()
                  .slice(0, 10),
              }
            : null,
        loanHistory: [
          {
            borrower: demoBorrower(borrower),
            checkedOutAt: date(-14),
            dueDate: date(-6).toISOString().slice(0, 10),
            returnedAt: date(-7),
          },
        ],
      };
    }).reverse(),
  );
}
app.listen(process.env.PORT || 3000, () => console.log("LabLedger ready"));

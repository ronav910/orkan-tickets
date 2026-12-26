// The program of the season. Dates are counted from today, so that there is
// always something coming up.
const program = [
  { id: "paper-lanterns", artist: "Paper Lanterns", support: "with Odd Weather", genre: "Dream pop", weeks: 1, weekday: 5, time: "20:00", price: 32,
    about: "Four people, eleven synthesizers and one very patient sound engineer. They play the new record from start to finish, then everything you came for." },
  { id: "tin-parade", artist: "Tin Parade", support: "ten people, one drum", genre: "Brass", weeks: 2, weekday: 6, time: "21:00", price: 26,
    about: "They start outside, on the street, and walk in with you. Bring shoes you can stand in. Nobody has ever stayed seated past the third song." },
  { id: "north-of-quiet", artist: "North of Quiet", support: "alone on stage", genre: "Piano", weeks: 3, weekday: 4, time: "19:30", price: 38,
    about: "One piano, no amplifier. The bar closes during the set, phones go away, and for seventy minutes the room belongs to the lowest string." },
  { id: "velvet-static", artist: "Velvet Static", support: "with Mara Okoye", genre: "Post-punk", weeks: 4, weekday: 5, time: "20:30", price: 29,
    about: "Loud, short and exact. Fourteen songs in fifty minutes, played by a trio that rehearses with a stopwatch on the drum riser." },
  { id: "sun-in-june", artist: "Sun in June", support: "with the Harbour Choir", genre: "Folk", weeks: 5, weekday: 6, time: "19:00", price: 34,
    about: "Songs about rivers and leaving, with forty voices behind them. The choir stands in the aisles, so every seat is a good one." },
];

// The room: rows A to H, with an aisle in the middle. The front rows cost more.
export const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
export const seatsPerRow = 12;
const front = 12;

export function events(today = new Date()) {
  return program.map(({ weeks, weekday, ...event }) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    date.setUTCDate(date.getUTCDate() + ((weekday - date.getUTCDay() + 7) % 7) + weeks * 7);
    return { ...event, date: date.toISOString().slice(0, 10), front: event.price + front };
  });
}

/** What a seat costs in whole euros, or null if there is no such seat. */
export function price(event, seat) {
  const [, row, number] = /^([A-H])([1-9]\d?)$/.exec(seat) ?? [];
  if (!row || Number(number) > seatsPerRow) return null;
  return rows.indexOf(row) < 2 ? event.front : event.price;
}

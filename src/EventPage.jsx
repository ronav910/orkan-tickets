import { useEffect, useRef, useState } from "react";
import { buy, day, euros, load, newId } from "./api.js";
import { go } from "./App.jsx";
import { Art, colors } from "./Poster.jsx";

const most = 6;

export function EventPage({ event, hall }) {
  const [taken, setTaken] = useState([]);
  const [chosen, setChosen] = useState([]);
  const [state, setState] = useState({ busy: false, error: "" });
  const id = useRef(newId()); // stays the same when the customer tries again
  const [paper, text] = colors[event.id];

  const refresh = () => load(`/events/${event.id}/taken`).then(setTaken, () => {});
  useEffect(() => {
    refresh();
  }, []);

  const cost = (seat) => (hall.rows.indexOf(seat[0]) < 2 ? event.front : event.price);
  const total = chosen.reduce((sum, seat) => sum + cost(seat), 0);

  function toggle(seat) {
    id.current = newId(); // other seats, so another order
    setState({ busy: false, error: "" });
    setChosen((seats) => (seats.includes(seat) ? seats.filter((s) => s !== seat) : [...seats, seat].slice(0, most)));
  }

  async function pay(submit) {
    submit.preventDefault();
    const { name, email } = Object.fromEntries(new FormData(submit.target));
    setState({ busy: true, error: "" });
    try {
      const order = await buy({ id: id.current, event: event.id, seats: chosen, name, email });
      go("/order/" + order.id);
    } catch (error) {
      setState({ busy: false, error: error.message });
      refresh();
    }
  }

  return (
    <article className="concert">
      <div className="poster" style={{ background: paper, color: text }}>
        <Art id={event.id} />
      </div>
      <div className="intro">
        <p>
          {day(event.date, { weekday: "long", day: "numeric", month: "long" })}, {event.time}
        </p>
        <h1>{event.artist}</h1>
        <p className="lead">{event.support}</p>
        <p>{event.about}</p>
      </div>

      <section className="room" style={{ "--paper": paper, "--text": text }}>
        <h2>Choose your seats</h2>
        <p className="stage">Stage</p>
        <div className="seats">
          {hall.rows.map((row, r) => (
            <div className="row" key={row} role="group" aria-label={"Row " + row}>
              <span aria-hidden="true">{row}</span>
              {Array.from({ length: hall.seatsPerRow }, (_, i) => {
                const seat = row + (i + 1);
                const gone = taken.includes(seat) && !chosen.includes(seat);
                return (
                  <button
                    key={seat}
                    className={r < 2 ? "seat front" : "seat"}
                    aria-pressed={chosen.includes(seat)}
                    aria-label={`Seat ${seat}, ${gone ? "taken" : euros(cost(seat))}`}
                    disabled={gone || state.busy || (chosen.length === most && !chosen.includes(seat))}
                    data-taken={gone || undefined}
                    onClick={() => toggle(seat)}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <ul className="legend">
          <li><i className="seat front" /> Rows A and B, {euros(event.front)}</li>
          <li><i className="seat" /> Rows C to H, {euros(event.price)}</li>
          <li><i className="seat" data-taken /> Taken</li>
        </ul>
      </section>

      <form className="checkout" onSubmit={pay}>
        <h2>Your tickets</h2>
        {chosen.length === 0 ? (
          <p>Pick up to six seats on the plan.</p>
        ) : (
          <>
            <ul className="lines">
              {chosen.map((seat) => (
                <li key={seat}>
                  <span>Seat {seat}</span> <span>{euros(cost(seat))}</span>
                </li>
              ))}
              <li className="total">
                <span>Total</span> <span>{euros(total)}</span>
              </li>
            </ul>
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength={100} />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required maxLength={200} />
            </label>
            {state.error && <p role="alert">{state.error}</p>}
            <button className="button" disabled={state.busy}>
              {state.busy ? "Paying…" : `Pay ${euros(total)}`}
            </button>
            <p className="small">This is a demo. It pays with a test card, and no money moves.</p>
          </>
        )}
      </form>
    </article>
  );
}

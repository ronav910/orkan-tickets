import { useEffect, useState } from "react";
import { day, euros, load } from "./api.js";
import { Message } from "./App.jsx";
import { Art, colors } from "./Poster.jsx";

/** The black stripes of a ticket. They are drawn from the order's number. */
function Stripes({ id }) {
  const bars = Array.from({ length: 44 }, (_, i) => 1 + (id.charCodeAt(i % id.length) * (i + 7)) % 4);
  let x = 0;
  return (
    <svg className="stripes" viewBox={`0 0 ${bars.reduce((a, b) => a + b + 2, 0)} 40`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map((width, i) => {
        const bar = <rect key={i} x={x} width={width} height="40" />;
        x += width + 2;
        return bar;
      })}
    </svg>
  );
}

export function TicketPage({ id, events }) {
  const [order, setOrder] = useState();
  const [error, setError] = useState();
  useEffect(() => {
    load("/orders/" + id).then(setOrder, setError);
  }, [id]);

  if (error) return <Message title="We can't find these tickets." text={error.message} />;
  if (!order) return null;
  const event = events.find((e) => e.id === order.event);
  if (!event || order.status !== "paid") return <Message title="This order isn't paid." text="Choose your seats again to finish it." />;
  const [paper, text] = colors[event.id];

  return (
    <section className="done">
      <h1>You're in, {order.name.split(" ")[0]}.</h1>
      <p className="lead">Show these at the door. See you on {day(event.date, { weekday: "long", day: "numeric", month: "long" })}.</p>
      <ul className="tickets">
        {order.seats.map((seat) => (
          <li key={seat} className="ticket" style={{ background: paper, color: text }}>
            <div className="picture">
              <Art id={event.id} />
            </div>
            <div className="facts">
              <h2>{event.artist}</h2>
              <p>
                {day(event.date, { day: "numeric", month: "long", year: "numeric" })}, {event.time}
              </p>
              <p>Halyard Hall</p>
            </div>
            <div className="stub">
              <p>
                Row {seat[0]}
                <b>{seat.slice(1)}</b>
              </p>
              <Stripes id={order.id + seat} />
            </div>
          </li>
        ))}
      </ul>
      <dl className="receipt">
        <dt>Paid</dt>
        <dd>{euros(order.total)}</dd>
        <dt>Order</dt>
        <dd>{order.id}</dd>
      </dl>
    </section>
  );
}

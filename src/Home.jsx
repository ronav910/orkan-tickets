import { day, euros } from "./api.js";
import { Link } from "./App.jsx";
import { Art, colors } from "./Poster.jsx";

export function Home({ events }) {
  const [next] = events;
  const [paper, text] = colors[next.id];
  return (
    <>
      <section className="next" style={{ background: paper, color: text }}>
        <Art id={next.id} />
        <div className="words">
          <p>
            {day(next.date, { weekday: "long", day: "numeric", month: "long" })}, {next.time}
          </p>
          <h1>{next.artist}</h1>
          <p>{next.support}</p>
          <Link to={"/concert/" + next.id} className="button">
            Choose your seats
          </Link>
        </div>
      </section>

      <section id="program">
        <h2>Program</h2>
        <ol className="program">
          {events.map((event) => (
            <li key={event.id} style={{ "--paper": colors[event.id][0], "--text": colors[event.id][1] }}>
              <Link to={"/concert/" + event.id}>
                <time dateTime={event.date}>
                  <b>{day(event.date, { day: "numeric" })}</b> {day(event.date, { month: "short" })}
                </time>
                <span className="who">
                  <strong>{event.artist}</strong> {event.genre}, {event.support}
                </span>
                <span className="from">from {euros(event.price)}</span>
                <span className="thumb">
                  <Art id={event.id} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

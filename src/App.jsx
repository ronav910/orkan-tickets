import { useEffect, useState } from "react";
import { load } from "./api.js";
import { EventPage } from "./EventPage.jsx";
import { Home } from "./Home.jsx";
import { TicketPage } from "./TicketPage.jsx";

export function go(path) {
  history.pushState(null, "", path);
  dispatchEvent(new PopStateEvent("popstate"));
  scrollTo(0, 0);
}

/** A link inside the website. It works without loading the page again. */
export function Link({ to, ...props }) {
  const open = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    go(to);
  };
  return <a href={to} onClick={open} {...props} />;
}

export function App() {
  const [path, setPath] = useState(location.pathname);
  const [hall, setHall] = useState();
  const [error, setError] = useState();

  useEffect(() => {
    const update = () => setPath(location.pathname);
    addEventListener("popstate", update);
    load("/events").then(setHall, setError);
    return () => removeEventListener("popstate", update);
  }, []);

  return (
    <>
      <header className="bar">
        <Link to="/" className="brand">
          Halyard Hall
        </Link>
        <nav>
          <a href="/#program">Program</a>
          <a href="#visit">Visit</a>
        </nav>
      </header>
      <main>
        {error && <Message title="The box office is closed for a moment." text="We couldn't load the program. Please try again soon." />}
        {hall && <Page hall={hall} path={path} />}
      </main>
      <footer id="visit">
        <p className="shout">See you at the hall.</p>
        <div>
          <p>
            Halyard Hall
            <br />
            14 Ropewalk, by the old harbour
          </p>
          <p>
            Doors open one hour before each concert.
            <br />
            All rows can be reached without steps.
          </p>
          <p>
            This is a demo website.
            <br />
            The concerts are made up, and no money moves.
          </p>
        </div>
      </footer>
    </>
  );
}

function Page({ hall, path }) {
  const [, page, id] = path.split("/");
  if (path === "/") return <Home events={hall.events} />;
  if (page === "order") return <TicketPage key={id} id={id} events={hall.events} />;
  const event = page === "concert" && hall.events.find((e) => e.id === id);
  if (event) return <EventPage key={id} event={event} hall={hall} />;
  return <Message title="Nothing is playing here." text="This page doesn't exist." />;
}

export function Message({ title, text }) {
  return (
    <section className="message">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/" className="button">
        See the program
      </Link>
    </section>
  );
}

const ink = "#141510", red = "#f0442c", blue = "#1f3fd1", yellow = "#f7b21b", green = "#1d6b4a", pink = "#f6a5c0", paper = "#f6f7f2";

/** The colors of each concert: the paper of its poster, and the text on it. */
export const colors = {
  "paper-lanterns": [blue, paper],
  "tin-parade": [yellow, ink],
  "north-of-quiet": [green, paper],
  "velvet-static": [red, ink],
  "sun-in-june": [pink, ink],
};

const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));

const art = {
  "paper-lanterns": () => {
    const lanterns = [[92, 120, 62, yellow], [250, 210, 84, red], [118, 340, 74, pink], [318, 420, 56, yellow], [226, 490, 40, paper]];
    // All cords come first, so that they hang behind the lanterns.
    const cords = lanterns.map(([x, y]) => <path key={"cord" + x} d={`M${x} 0V${y}`} stroke={paper} strokeWidth="2" />);
    return cords.concat(lanterns.map(([x, y, r, fill]) => (
      <g key={x}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={fill} />
        {[0.72, 0.36, 0].map((k) => (
          <ellipse key={k} cx={x} cy={y} rx={r * k} ry={r * 1.15} fill="none" stroke={blue} strokeWidth="2" />
        ))}
        <path d={`M${x - r * 0.4} ${y - r * 1.08}h${r * 0.8}M${x - r * 0.4} ${y + r * 1.08}h${r * 0.8}`} stroke={ink} strokeWidth="9" />
      </g>
    )));
  },
  "tin-parade": () =>
    [[110, 150, 150], [300, 300, 170], [90, 430, 130]].map(([x, y, r], n) => (
      <g key={n}>
        {times(6, (i) => (
          <circle key={i} cx={x + i * 7} cy={y + i * 5} r={r * (1 - i * 0.165)} fill={[red, paper, ink, yellow, red, ink][(i + n) % 6]} />
        ))}
      </g>
    )),
  "north-of-quiet": () => (
    <>
      {times(9, (i) => (
        <rect key={i} x={i * 45} y={i === 5 ? 70 : 0} width="42" height="470" fill={i === 5 ? yellow : paper} />
      ))}
      {[0, 1, 3, 4, 6, 7].map((i) => (
        <rect key={i} x={i * 45 + 30} y="0" width="27" height="285" fill={ink} />
      ))}
    </>
  ),
  "velvet-static": () =>
    times(26, (i) => {
      const shift = Math.sin(i * 12.9) * 90;
      return (
        <g key={i}>
          <rect x={60 + shift} y={i * 21} width={210 + Math.cos(i * 7.3) * 90} height="13" fill={ink} />
          {i % 4 === 1 && <rect x={250 + shift} y={i * 21} width="90" height="13" fill={paper} />}
        </g>
      );
    }),
  "sun-in-june": () => (
    <>
      <circle cx="200" cy="230" r="165" fill={red} />
      {times(8, (i) => (
        <path
          key={i}
          d={`M-20 ${262 + i * 34}q55 ${-26 + i * 2} 110 0t110 0t110 0t110 0`}
          fill="none"
          stroke={i % 2 ? pink : blue}
          strokeWidth={14 + i * 2.6}
        />
      ))}
    </>
  ),
};

/** The picture of a poster. The words on it are ordinary text on top. */
export function Art({ id }) {
  return (
    <svg className="art" viewBox="0 0 400 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="540" fill={colors[id][0]} />
      {art[id]()}
    </svg>
  );
}

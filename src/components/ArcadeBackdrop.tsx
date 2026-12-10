export function ArcadeBackdrop() {
  const colours = ['#dfff38', '#30e5d2', '#ff438f', '#48aaff', '#ffbf27'];

  return (
    <div className="arcade-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice">
        <g className="wireframes" fill="none">
          {Array.from({ length: 16 }, (_, index) => (
            <polygon
              key={index}
              points="0,-300 260,-150 260,150 0,300 -260,150 -260,-150"
              transform={`translate(720 500) rotate(${index * 11}) scale(${0.3 + index * 0.17})`}
              stroke={colours[index % colours.length]}
            />
          ))}
        </g>
        <g className="edge-fragments">
          {Array.from({ length: 18 }, (_, index) => (
            <path
              key={index}
              d="M-22-22H22V-6H-6V22H-22Z"
              fill={colours[index % colours.length]}
              transform={`translate(${index % 2 ? 1385 - (index % 3) * 16 : 36 + (index % 3) * 16} ${index * 67 - 80}) rotate(${index * 37})`}
            />
          ))}
        </g>
        <g className="background-specks">
          {Array.from({ length: 65 }, (_, index) => (
            <circle
              key={index}
              cx={(index * 173 + 41) % 1440}
              cy={(index * 97 + 69) % 1000}
              r={1 + (index % 3) * 0.7}
              fill={colours[index % colours.length]}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

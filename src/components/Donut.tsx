interface Segment {
  label: string;
  value: number;
  color: string;
}

export function Donut({
  segments,
  total,
  label,
}: {
  segments: Segment[];
  total: number;
  label: string;
}) {
  const size = 132;
  const stroke = 15;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const sum = segments.reduce((value, segment) => value + segment.value, 0);
  const gap = segments.filter((segment) => segment.value > 0).length > 1 ? 3 : 0;

  let offset = 0;

  return (
    <div className="donut">
      <div className="donut__figure">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          width={size}
          height={size}
          role="img"
          aria-label={`${label}: ${segments
            .map((segment) => `${segment.value} ${segment.label}`)
            .join(", ")}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EDF1F6"
            strokeWidth={stroke}
          />
          {segments.map((segment) => {
            if (segment.value === 0 || sum === 0) return null;
            const length = (segment.value / sum) * circumference;
            const dash = Math.max(length - gap, 0);
            const circle = (
              <circle
                key={segment.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                strokeLinecap="butt"
              />
            );
            offset += length;
            return circle;
          })}
        </svg>
        <div className="donut__center">
          <strong>{total}</strong>
          <span>Projekte</span>
        </div>
      </div>
    </div>
  );
}

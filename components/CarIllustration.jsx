"use client";

import { useId } from "react";
import { CAR_SHAPES } from "@/lib/carShapes";
import { cn, shade } from "@/lib/utils";

function isDarkColor(hex) {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  const number = parseInt(full, 16);
  const r = number >> 16;
  const g = (number >> 8) & 0x00ff;
  const b = number & 0x0000ff;
  return 0.299 * r + 0.587 * g + 0.114 * b < 78;
}

/**
 * A fully vector car with live-recolourable paint, three wheel designs and
 * independently spinning wheel groups. One component powers the category
 * carousel, the catalog, and the configurator, so the car never "changes
 * character" between sections.
 */
export default function CarIllustration({
  variant = "sport",
  color = "#DCE0DA",
  wheels = "turbine",
  driving = false,
  beam = false,
  className,
  label,
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const shape = CAR_SHAPES[variant] || CAR_SHAPES.sport;
  const dark = isDarkColor(color);
  const ref = (name) => `vm-${uid}-${name}`;
  const url = (name) => `url(#${ref(name)})`;

  const paint = (percent) => shade(color, dark ? percent * 1.55 : percent);
  const deep = shade(color, dark ? -40 : -52);
  const rearWheel = shape.wheels[0];
  const frontWheel = shape.wheels[1];

  const stops = [
    { offset: "0%", color: paint(46) },
    { offset: "16%", color: paint(13) },
    { offset: "44%", color: color },
    { offset: "70%", color: paint(-20) },
    { offset: "100%", color: paint(-44) },
  ];

  return (
    <svg
      className={cn("car-svg", className)}
      viewBox="0 0 1200 520"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : "true"}
      focusable="false"
      data-driving={driving ? "true" : "false"}
      data-variant={variant}
    >
      <defs>
        <linearGradient id={ref("body")} x1="0.08" y1="0" x2="0.2" y2="1">
          {stops.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={stop.color}
            />
          ))}
        </linearGradient>

        <linearGradient id={ref("side")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
          <stop offset="9%" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="30%" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="58%" stopColor="#000" stopOpacity="0.06" />
          <stop offset="86%" stopColor="#000" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.48" />
        </linearGradient>

        <linearGradient id={ref("sweep")} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="36%" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="48%" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={ref("lower")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.42" />
        </linearGradient>

        <linearGradient id={ref("glass")} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#9eaaa4" stopOpacity="0.82" />
          <stop offset="18%" stopColor="#3d4945" stopOpacity="0.94" />
          <stop offset="48%" stopColor="#131918" />
          <stop offset="100%" stopColor="#050707" />
        </linearGradient>

        <linearGradient id={ref("glassSheen")} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#d5ff8a" stopOpacity="0.32" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={ref("tire")} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0%" stopColor="#343736" />
          <stop offset="52%" stopColor="#131414" />
          <stop offset="88%" stopColor="#090909" />
          <stop offset="100%" stopColor="#050505" />
        </radialGradient>

        <linearGradient id={ref("rim")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#666b67" />
          <stop offset="22%" stopColor="#e2e6e1" />
          <stop offset="44%" stopColor="#7d837e" />
          <stop offset="68%" stopColor="#d4d8d3" />
          <stop offset="100%" stopColor="#555a56" />
        </linearGradient>

        <linearGradient id={ref("light")} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#B6FF00" />
          <stop offset="55%" stopColor="#E8FFBF" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>

        <linearGradient id={ref("beam")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B6FF00" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#B6FF00" stopOpacity="0" />
        </linearGradient>

        <radialGradient id={ref("glow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#B6FF00" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#B6FF00" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#B6FF00" stopOpacity="0" />
        </radialGradient>

        <filter id={ref("blur")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={ref("blurSm")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={ref("blurXs")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>

        <clipPath id={ref("bodyClip")}>
          <path d={shape.body} />
        </clipPath>
        <clipPath id={ref("glassClip")}>
          <path d={shape.glass[0]} />
        </clipPath>
      </defs>

      {/* Ambient floor shadow + acid underglow */}
      <ellipse
        cx="600"
        cy="474"
        rx="446"
        ry="17"
        fill="#000"
        opacity="0.62"
        filter={url("blur")}
      />
      <ellipse
        cx="600"
        cy="472"
        rx="350"
        ry="18"
        fill="#B6FF00"
        opacity="0.2"
        filter={url("blur")}
      />
      <ellipse
        cx="600"
        cy="474"
        rx="310"
        ry="1.6"
        fill="#B6FF00"
        opacity="0.42"
        filter={url("blurXs")}
      />

      {/* Rear light bloom sits behind the body */}
      <ellipse
        cx="112"
        cy="324"
        rx="58"
        ry="34"
        fill={url("glow")}
        opacity="0.5"
      />

      {/* Headlight beam, only enabled in large hero-like stages */}
      {beam && (
        <polygon
          points="1064,316 1200,262 1200,448 1072,336"
          fill={url("beam")}
          opacity="0.72"
          filter={url("blurSm")}
        />
      )}

      {/* Painted body */}
      <g>
        <path
          d={shape.body}
          fill={url("body")}
          stroke={deep}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        <g clipPath={url("bodyClip")}>
          <rect x="40" y="90" width="1120" height="330" fill={url("side")} />
          {/* diagonal studio reflection across doors */}
          <polygon
            points="250,80 410,80 300,430 150,430"
            fill={url("sweep")}
          />
          <polygon
            points="700,80 768,80 660,430 592,430"
            fill={url("sweep")}
            opacity="0.65"
          />
          <rect x="40" y="292" width="1120" height="130" fill={url("lower")} />
          {/* acid horizon reflection along the lower body */}
          <rect
            x="40"
            y="356"
            width="1120"
            height="30"
            fill="#B6FF00"
            opacity={dark ? "0.08" : "0.045"}
          />
          {/* roof + shoulder studio highlights */}
          <path
            d={shape.topHighlight}
            fill="none"
            stroke="#fff"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity={dark ? "0.52" : "0.68"}
            filter={url("blurXs")}
          />
          <path
            d={shape.topHighlight}
            fill="none"
            stroke="#fff"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>

        <path
          d={shape.shoulderHighlight}
          fill="none"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity={dark ? "0.36" : "0.46"}
        />
        <path
          d={shape.lowerHighlight}
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.22"
        />
      </g>

      {/* Glasshouse */}
      <g>
        {shape.glass.map((glass, index) => (
          <g key={glass}>
            <path
              d={glass}
              fill={url("glass")}
              stroke={shade(color, dark ? 24 : -54)}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d={glass} fill={url("glassSheen")} />
            <path
              d={glass}
              fill="none"
              stroke="#fff"
              strokeOpacity="0.22"
              strokeWidth="1.1"
              transform="translate(0 3)"
            />
            {index === 0 && (
              <g clipPath={url("glassClip")}>
                <polygon
                  points="500,140 566,140 470,280 414,280"
                  fill="#fff"
                  opacity="0.14"
                />
                <polygon
                  points="640,140 662,140 570,280 548,280"
                  fill="#B6FF00"
                  opacity="0.08"
                />
              </g>
            )}
          </g>
        ))}

        {shape.pillars.map((pillar, index) => (
          <g key={index}>
            <line
              x1={pillar.x}
              y1={pillar.y1}
              x2={pillar.x}
              y2={pillar.y2}
              stroke={shade(color, dark ? 10 : -52)}
              strokeWidth={pillar.w}
              strokeLinecap="round"
            />
            <line
              x1={pillar.x - pillar.w * 0.22}
              y1={pillar.y1 + 4}
              x2={pillar.x - pillar.w * 0.22}
              y2={pillar.y2 - 4}
              stroke="#fff"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
          </g>
        ))}
      </g>

      {/* Door seams, handles, vents, mirror */}
      <g>
        {shape.seams.map((seam) => (
          <path
            key={seam}
            d={seam}
            fill="none"
            stroke={shade(color, dark ? 34 : -58)}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.6"
          />
        ))}
        {shape.handles.map((handle, index) => (
          <g key={index}>
            <rect
              x={handle.x}
              y={handle.y}
              width={handle.w}
              height="7"
              rx="3.5"
              fill={shade(color, dark ? 42 : -46)}
              stroke="#fff"
              strokeOpacity="0.22"
              strokeWidth="0.8"
            />
            <line
              x1={handle.x + 6}
              y1={handle.y + 2}
              x2={handle.x + handle.w - 6}
              y2={handle.y + 2}
              stroke="#fff"
              strokeOpacity="0.38"
              strokeWidth="1"
            />
          </g>
        ))}
        <path
          d={shape.mirror}
          fill={shade(color, dark ? 34 : 4)}
          stroke={shade(color, dark ? 4 : -48)}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d={shape.mirrorLine}
          fill="none"
          stroke={shade(color, dark ? 30 : -46)}
          strokeWidth="1.5"
          opacity="0.55"
          strokeLinecap="round"
        />
        <path
          d={shape.vent}
          fill="#090a0a"
          opacity="0.8"
          stroke={shade(color, dark ? 34 : -46)}
          strokeWidth="1.2"
        />
        <line
          x1="884"
          y1="328"
          x2="918"
          y2="333"
          stroke="#B6FF00"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>

      {/* Rocker panel + accent strip */}
      <g>
        <path
          d={`M ${rearWheel.x + shape.archR - 2} ${shape.archY - 2} L ${
            frontWheel.x - shape.archR + 2
          } ${shape.archY - 2}`}
          stroke="#0a0b0a"
          strokeWidth="11"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d={`M ${rearWheel.x + shape.archR + 26} ${shape.archY - 8} L ${
            frontWheel.x - shape.archR - 26
          } ${shape.archY - 8}`}
          stroke={shape.chrome ? "#d7dbd6" : "#B6FF00"}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity={shape.chrome ? "0.7" : "0.82"}
        />
        {shape.charger && (
          <g>
            <rect
              x="222"
              y="296"
              width="18"
              height="9"
              rx="4.5"
              fill="#B6FF00"
              opacity="0.9"
            />
            <circle cx="216" cy="300.5" r="12" fill={url("glow")} />
          </g>
        )}
        {shape.roofRail && (
          <g>
            <path
              d="M 350 114 L 622 110"
              stroke="#121313"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 352 111 L 620 107"
              stroke="#fff"
              strokeOpacity="0.24"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <line x1="398" y1="118" x2="394" y2="130" stroke="#121313" strokeWidth="6" />
            <line x1="572" y1="115" x2="574" y2="127" stroke="#121313" strokeWidth="6" />
          </g>
        )}
      </g>

      {/* Wheel wells, then wheels on top */}
      <g>
        {shape.wheels.map((wheel) => (
          <path
            key={`well-${wheel.name}`}
            d={`M ${wheel.x + shape.archR} ${shape.archY} A ${
              shape.archR
            } ${shape.archR} 0 0 0 ${wheel.x - shape.archR} ${shape.archY} Z`}
            fill="#050606"
          />
        ))}

        {shape.wheels.map((wheel) => (
          <Wheel
            key={wheel.name}
            cx={wheel.x}
            cy={wheel.y}
            r={wheel.r}
            style={wheels}
            refs={ref}
            url={url}
          />
        ))}

        {shape.wheels.map((wheel) => (
          <g key={`arch-${wheel.name}`}>
            <path
              d={`M ${wheel.x + shape.archR} ${shape.archY} A ${
                shape.archR
              } ${shape.archR} 0 0 0 ${wheel.x - shape.archR} ${shape.archY}`}
              fill="none"
              stroke="#131514"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`M ${wheel.x + shape.archR - 7} ${shape.archY - 2} A ${
                shape.archR - 7
              } ${shape.archR - 7} 0 0 0 ${wheel.x - shape.archR + 7} ${
                shape.archY - 2
              }`}
              fill="none"
              stroke="#B6FF00"
              strokeOpacity="0.22"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>

      {/* Front fascia + headlight cluster */}
      <g>
        <path
          d={shape.headlight.intake}
          fill="#080909"
          opacity="0.92"
          stroke={shade(color, dark ? 26 : -42)}
          strokeWidth="1.5"
        />
        <path
          d={shape.headlight.accent}
          fill="none"
          stroke="#B6FF00"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.86"
        />
        {shape.chrome && (
          <path
            d="M 1002 348 L 1084 336"
            stroke="#e7eae6"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
          />
        )}
        <g className="headlight-beam" opacity="0.88">
          <ellipse
            cx="1052"
            cy="320"
            rx="62"
            ry="38"
            fill={url("glow")}
            opacity="0.6"
          />
          <path
            d={shape.headlight.main}
            fill={url("light")}
            filter={url("blurSm")}
            opacity="0.9"
          />
          <path
            d={shape.headlight.main}
            fill={url("light")}
            stroke="#fff"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d={shape.headlight.line}
            fill="none"
            stroke="#FBFFEF"
            strokeWidth="5"
            strokeLinecap="round"
            filter={url("blurXs")}
          />
          <path
            d={shape.headlight.line}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Rear light bar */}
      <g>
        <path
          d={shape.taillight}
          fill={url("light")}
          opacity="0.82"
          filter={url("blurSm")}
        />
        <path
          d={shape.taillight}
          fill={url("light")}
          stroke="#F6FFE3"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d={shape.taillightLine}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.9"
        />
      </g>
    </svg>
  );
}

/**
 * Wheel assembly. `wheel-spokes` is the group CSS rotates while the car
 * is driving; tyres, brake calipers and wells stay still.
 */
function Wheel({ cx, cy, r, style, refs, url }) {
  const rimR = r * 0.66;
  const hubR = rimR * 0.2;
  const spinStyle = {
    "--wheel-x": `${cx}px`,
    "--wheel-y": `${cy}px`,
  };

  const blades = Array.from({ length: 5 });
  const turbineBlades = Array.from({ length: 12 });
  const forgedPairs = Array.from({ length: 5 });

  return (
    <g>
      {/* Tyre */}
      <circle cx={cx} cy={cy} r={r} fill={url("tire")} />
      <circle
        cx={cx}
        cy={cy}
        r={r - 3}
        fill="none"
        stroke="#050505"
        strokeWidth="2.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.89}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.08"
        strokeWidth="1.6"
      />
      {/* subtle tread notches */}
      {Array.from({ length: 20 }).map((_, index) => {
        const angle = (index / 20) * Math.PI * 2;
        // Rounding keeps server and client strings identical during hydration.
        const round = (number) => Number(number.toFixed(2));
        const x1 = round(cx + Math.cos(angle) * (r - 7));
        const y1 = round(cy + Math.sin(angle) * (r - 7));
        const x2 = round(cx + Math.cos(angle) * (r - 1.5));
        const y2 = round(cy + Math.sin(angle) * (r - 1.5));
        return (
          <line
            key={index}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#000"
            strokeOpacity="0.36"
            strokeWidth="2"
          />
        );
      })}

      {/* Inner barrel + brake disc */}
      <circle cx={cx} cy={cy} r={rimR * 1.04} fill="#070808" />
      <circle
        cx={cx}
        cy={cy}
        r={rimR * 0.74}
        fill="none"
        stroke="#2e312f"
        strokeWidth="2"
      />

      {/* Acid brake caliper */}
      {style !== "aero" && (
        <path
          d={`M ${cx - rimR * 0.82} ${cy - rimR * 0.18} A ${
            rimR * 0.84
          } ${rimR * 0.84} 0 0 1 ${cx - rimR * 0.18} ${cy - rimR * 0.82}`}
          fill="none"
          stroke="#B6FF00"
          strokeWidth={rimR * 0.17}
          strokeLinecap="round"
        />
      )}

      <g className="wheel-spokes" style={spinStyle}>
        {style === "aero" && (
          <>
            <circle
              cx={cx}
              cy={cy}
              r={rimR}
              fill={url("rim")}
              stroke="#0b0c0b"
              strokeWidth="2.4"
            />
            <circle
              cx={cx}
              cy={cy}
              r={rimR * 0.86}
              fill="none"
              stroke="#0c0d0c"
              strokeWidth="1.4"
              opacity="0.55"
            />
            {blades.map((_, index) => (
              <g key={index} transform={`rotate(${index * 72} ${cx} ${cy})`}>
                <path
                  d={`M ${cx + rimR * 0.27} ${cy - rimR * 0.13} L ${
                    cx + rimR * 0.82
                  } ${cy - rimR * 0.115} Q ${cx + rimR * 0.9} ${cy} ${
                    cx + rimR * 0.82
                  } ${cy + rimR * 0.115} L ${cx + rimR * 0.27} ${
                    cy + rimR * 0.13
                  } Q ${cx + rimR * 0.21} ${cy} ${
                    cx + rimR * 0.27
                  } ${cy - rimR * 0.13} Z`}
                  fill="#090a0a"
                />
                <line
                  x1={cx + rimR * 0.4}
                  y1={cy - rimR * 0.165}
                  x2={cx + rimR * 0.78}
                  y2={cy - rimR * 0.15}
                  stroke="#fff"
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
              </g>
            ))}
            <circle
              cx={cx + rimR * 0.79}
              cy={cy - rimR * 0.42}
              r={rimR * 0.055}
              fill="#B6FF00"
            />
          </>
        )}

        {style === "turbine" && (
          <>
            <circle
              cx={cx}
              cy={cy}
              r={rimR * 0.92}
              fill="none"
              stroke={url("rim")}
              strokeWidth={rimR * 0.15}
            />
            <circle
              cx={cx}
              cy={cy}
              r={rimR * 0.98}
              fill="none"
              stroke="#0b0c0b"
              strokeWidth="1.4"
            />
            {turbineBlades.map((_, index) => (
              <g key={index} transform={`rotate(${index * 30} ${cx} ${cy})`}>
                <path
                  d={`M ${cx + rimR * 0.2} ${cy + rimR * 0.04} Q ${
                    cx + rimR * 0.54
                  } ${cy - rimR * 0.16} ${cx + rimR * 0.88} ${
                    cy - rimR * 0.1
                  }`}
                  fill="none"
                  stroke={url("rim")}
                  strokeWidth={rimR * 0.075}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${cx + rimR * 0.24} ${cy + rimR * 0.01} Q ${
                    cx + rimR * 0.56
                  } ${cy - rimR * 0.2} ${cx + rimR * 0.86} ${
                    cy - rimR * 0.14
                  }`}
                  fill="none"
                  stroke="#fff"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <circle
              cx={cx + rimR * 0.64}
              cy={cy - rimR * 0.68}
              r={rimR * 0.05}
              fill="#B6FF00"
            />
          </>
        )}

        {style === "forged" && (
          <>
            <circle
              cx={cx}
              cy={cy}
              r={rimR * 0.92}
              fill="none"
              stroke={url("rim")}
              strokeWidth={rimR * 0.12}
            />
            {forgedPairs.map((_, index) => (
              <g key={index} transform={`rotate(${index * 72} ${cx} ${cy})`}>
                <line
                  x1={cx + rimR * 0.22}
                  y1={cy - rimR * 0.06}
                  x2={cx + rimR * 0.86}
                  y2={cy - rimR * 0.13}
                  stroke={url("rim")}
                  strokeWidth={rimR * 0.085}
                  strokeLinecap="round"
                />
                <line
                  x1={cx + rimR * 0.22}
                  y1={cy + rimR * 0.06}
                  x2={cx + rimR * 0.86}
                  y2={cy + rimR * 0.1}
                  stroke={url("rim")}
                  strokeWidth={rimR * 0.085}
                  strokeLinecap="round"
                />
                <line
                  x1={cx + rimR * 0.3}
                  y1={cy - rimR * 0.095}
                  x2={cx + rimR * 0.82}
                  y2={cy - rimR * 0.165}
                  stroke="#fff"
                  strokeOpacity="0.35"
                  strokeWidth="1.1"
                />
              </g>
            ))}
            <circle
              cx={cx + rimR * 0.86}
              cy={cy}
              r={rimR * 0.045}
              fill="#B6FF00"
            />
          </>
        )}
      </g>

      {/* Hub + acid center mark */}
      <circle
        cx={cx}
        cy={cy}
        r={hubR * 1.28}
        fill="#0a0b0a"
        stroke="#3b3e3c"
        strokeWidth="1.4"
      />
      <circle
        cx={cx}
        cy={cy}
        r={hubR * 0.82}
        fill="none"
        stroke={url("rim")}
        strokeWidth={rimR * 0.055}
      />
      <circle cx={cx} cy={cy} r={hubR * 0.34} fill="#B6FF00" />
      <circle
        cx={cx}
        cy={cy}
        r={hubR * 1.12}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.14"
        strokeWidth="1"
      />
    </g>
  );
}

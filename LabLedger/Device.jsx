import React from "react";
export default function Device({ d }) {
  const j = ["ESP", "RPI", "ARD", "ULT", "DMM", "PIC", "DHT", "BRD"].indexOf(
    d.assetTag.split("-")[0],
  );
  const pins = Array.from({ length: 13 }, (_, i) => i);
  return (
    <svg className="device" viewBox="0 0 64 54" aria-hidden="true">
      <g transform="rotate(-17 32 27)">
        {j === 4 ? (
          <g>
            <rect x="19" y="4" width="26" height="46" rx="4" fill="#495b7d" />
            <rect x="22" y="7" width="20" height="39" rx="2" fill="#252937" />
            <rect x="24" y="10" width="16" height="9" fill="#bcd0bb" />
            <circle cx="32" cy="31" r="8" stroke="#999" />
            <path stroke="white" strokeWidth="2" d="m29 36 6-10" />
            <circle cx="38" cy="42" r="2" fill="red" />
          </g>
        ) : j === 6 ? (
          <g>
            <path
              stroke="#888"
              strokeWidth="2"
              d="M22 32v16m7-16v16m7-16v16m7-16v16"
            />
            <rect
              x="17"
              y="6"
              width="30"
              height="32"
              rx="3"
              fill="#eee"
              stroke="#aaa"
            />
            {pins.slice(0, 6).map((i) => (
              <path
                key={i}
                stroke="#858993"
                strokeWidth="2"
                strokeDasharray="3 2"
                d={"M21 " + (11 + i * 4) + "h23"}
              />
            ))}
          </g>
        ) : (
          <g>
            <rect x="6" y="11" width="52" height="34" rx="3" fill="#122330" />
            <rect
              x="6"
              y="9"
              width="52"
              height="34"
              rx="3"
              fill={
                [
                  "#252932",
                  "#495b7d",
                  "#23354d",
                  "#495b7d",
                  "",
                  "#8ba3c5",
                  "",
                  "#dadce1",
                ][j] || "#285a78"
              }
            />
            {pins.map((i) => (
              <g key={i}>
                <path
                  stroke="#fff"
                  opacity=".22"
                  d={`M${8 + i * 3.8} 13v6l4 5v16`}
                />
                {[12, 40].map((y) => (
                  <circle
                    key={y}
                    cx={9 + i * 3.8}
                    cy={y}
                    r="1.3"
                    fill="#21242a"
                    stroke="#f0ecdd"
                    strokeWidth=".6"
                  />
                ))}
              </g>
            ))}
            {j === 3 ? (
              [20, 44].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="26" r="11" fill="#ccc" />
                  <circle
                    cx={x}
                    cy="24"
                    r="10"
                    fill="#20232e"
                    stroke="#eee"
                    strokeWidth="2"
                  />
                  <circle
                    cx={x}
                    cy="24"
                    r="7"
                    stroke="#666"
                    strokeDasharray="1 2"
                  />
                </g>
              ))
            ) : j === 7 ? (
              pins.map((i) => (
                <path
                  key={i}
                  stroke="#666"
                  strokeDasharray="1 2"
                  d={`M${9 + i * 3.8} 16v21`}
                />
              ))
            ) : (
              <>
                <rect
                  x="4"
                  y="20"
                  width={j === 2 ? 15 : 10}
                  height="12"
                  fill="#c8cad0"
                  stroke="#888"
                />
                <rect
                  x="22"
                  y="17"
                  width={j === 0 ? 22 : 15}
                  height="17"
                  fill={j === 0 ? "#c9cbd0" : "#181c24"}
                />
                <path stroke="#fff" opacity=".6" d="M25 20h8m-8 3h10m-10 3h5" />
                {j === 1 ? (
                  [15, 27].map((y) => (
                    <rect
                      key={y}
                      x="44"
                      y={y}
                      width="16"
                      height="11"
                      fill="#ddd"
                      stroke="#999"
                    />
                  ))
                ) : (
                  <path
                    stroke="#8ba3c5"
                    fill="none"
                    d="M47 18h6v3h-6v3h6v3h-6v4h6"
                  />
                )}
                <circle cx="18" cy="34" r="2" fill="#f0ecdd" />
              </>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}

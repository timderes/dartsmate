import React from "react";
import { Button, Group } from "@mantine/core";
import { useTranslation } from "next-i18next/pages";
import type { BoardMultiplier } from "@/lib/multiplayer/boardIntents";

const NUMBERS = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
];
const RINGS: { path: string; multiplier: BoardMultiplier }[] = [
  {
    path: "M-6-38a38 38 0 0112 0l15-95a133 133 0 00-42 0z",
    multiplier: "single",
  },
  {
    path: "M-21-133a133 133 0 0142 0l3-19a152 152 0 00-48 0z",
    multiplier: "double",
  },
  {
    path: "M-12-76a76 76 0 0124 0l3-19a95 95 0 00-30 0z",
    multiplier: "triple",
  },
];

type DartboardInputProps = {
  disabled?: boolean;
  onTap: (zone: number, multiplier: BoardMultiplier) => void;
};

/** Clickable dartboard: tap a field and the zone and multiplier are sent. */
const DartboardInput = ({ disabled = false, onTap }: DartboardInputProps) => {
  const { t } = useTranslation();
  const fill = (ring: BoardMultiplier, idx: number) =>
    ring === "single"
      ? idx % 2 === 0
        ? "#1a1a1a"
        : "#f1e9d2"
      : idx % 2 === 0
        ? "#c92a2a"
        : "#2f9e44";
  return (
    <div style={{ opacity: disabled ? 0.5 : 1 }}>
      <svg
        viewBox="-160 -160 320 320"
        style={{
          display: "block",
          margin: "0 auto",
          maxWidth: 360,
          width: "100%",
          pointerEvents: disabled ? "none" : "auto",
        }}
        role="group"
        aria-label={t("multiplayer:input.board")}
      >
        <circle r="158" fill="#111" />
        {RINGS.map((ring) =>
          NUMBERS.map((number, idx) => (
            <path
              key={`${ring.multiplier}-${number}`}
              d={ring.path}
              fill={fill(ring.multiplier, idx)}
              stroke="#fff"
              strokeWidth="0.5"
              transform={`rotate(${idx * 18})`}
              style={{ cursor: "pointer" }}
              onClick={() => onTap(number, ring.multiplier)}
            />
          )),
        )}
        <circle
          r="39"
          fill="#2f9e44"
          stroke="#fff"
          strokeWidth="0.5"
          style={{ cursor: "pointer" }}
          onClick={() => onTap(25, "single")}
        />
        <circle
          r="19"
          fill="#c92a2a"
          stroke="#fff"
          strokeWidth="0.5"
          style={{ cursor: "pointer" }}
          onClick={() => onTap(50, "single")}
        />
        {NUMBERS.map((number, idx) => (
          <text
            key={number}
            transform={`rotate(${idx * 18}) translate(0 -143)`}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="14"
            fill="#fff"
            pointerEvents="none"
          >
            <tspan>{number}</tspan>
          </text>
        ))}
      </svg>
      <Group justify="center" mt="xs">
        <Button
          variant="default"
          size="xs"
          disabled={disabled}
          onClick={() => onTap(0, "single")}
        >
          {t("multiplayer:input.miss")}
        </Button>
      </Group>
    </div>
  );
};

export default DartboardInput;

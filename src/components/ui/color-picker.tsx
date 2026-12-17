"use client";

/**
 * ColorPicker — dark-mode adaptation of the supplied reference:
 * 2D saturation/value field, vivid hue slider, current swatch, precise HEX
 * entry. Pointer + keyboard accessible; emits on every change so the live
 * preview updates immediately. Invalid HEX is flagged, never applied.
 */

import * as React from "react";
import { isValidHex, normalizeHex, luminance } from "@/lib/config/design-tokens";

interface HSV { h: number; s: number; v: number }

function hsvToHex({ h, s, v }: HSV): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
}

function hexToHsv(hex: string, prevH: number): HSV {
  const n = normalizeHex(hex);
  if (!n) return { h: prevH, s: 1, v: 1 };
  const r = parseInt(n.slice(1, 3), 16) / 255;
  const g = parseInt(n.slice(3, 5), 16) / 255;
  const b = parseInt(n.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  } else h = prevH;
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

export interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label: string;
  id: string;
}

export function ColorPicker({ value, onChange, label, id }: ColorPickerProps) {
  const [hsv, setHsv] = React.useState<HSV>(() => hexToHsv(value, 340));
  const [hexText, setHexText] = React.useState(value);
  const [hexInvalid, setHexInvalid] = React.useState(false);
  const fieldRef = React.useRef<HTMLDivElement>(null);
  const lastEmitted = React.useRef<string>(normalizeHex(value) ?? value);
  const hsvRef = React.useRef(hsv);
  hsvRef.current = hsv;

  /* external value changes (presets, randomize, remix) */
  React.useEffect(() => {
    const n = normalizeHex(value);
    if (n && n !== lastEmitted.current) {
      lastEmitted.current = n;
      setHsv((prev) => hexToHsv(n, prev.h));
      setHexText(n);
      setHexInvalid(false);
    }
  }, [value]);

  const emit = React.useCallback((next: HSV) => {
    setHsv(next);
    const hex = hsvToHex(next);
    lastEmitted.current = hex;
    setHexText(hex);
    setHexInvalid(false);
    onChange(hex);
  }, [onChange]);

  const fieldFromPointer = React.useCallback((e: React.PointerEvent) => {
    const el = fieldRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const v = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    emit({ ...hsvRef.current, s, v });
  }, [emit]);

  const onFieldKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const cur = hsvRef.current;
    let next: HSV | null = null;
    if (e.key === "ArrowLeft") next = { ...cur, s: Math.max(0, cur.s - step) };
    if (e.key === "ArrowRight") next = { ...cur, s: Math.min(1, cur.s + step) };
    if (e.key === "ArrowUp") next = { ...cur, v: Math.min(1, cur.v + step) };
    if (e.key === "ArrowDown") next = { ...cur, v: Math.max(0, cur.v - step) };
    if (next) {
      e.preventDefault();
      emit(next);
    }
  };

  const commitHex = () => {
    const n = normalizeHex(hexText);
    if (n) {
      lastEmitted.current = n;
      setHsv((prev) => hexToHsv(n, prev.h));
      setHexText(n);
      setHexInvalid(false);
      onChange(n);
    } else {
      setHexInvalid(true);
    }
  };

  const hueHex = hsvToHex({ h: hsv.h, s: 1, v: 1 });
  const current = hsvToHex(hsv);
  const swatchTextDark = luminance(current) > 0.6;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label htmlFor={`${id}-hex`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A8FA3]">
          {label}
        </label>
        <span className="font-mono text-[10px] text-[#5C5366]">{current}</span>
      </div>

      {/* SV field */}
      <div
        ref={fieldRef}
        role="slider"
        tabIndex={0}
        aria-label={`${label}: saturation and brightness. Arrow keys adjust; shift for larger steps.`}
        aria-valuetext={`${Math.round(hsv.s * 100)}% saturation, ${Math.round(hsv.v * 100)}% brightness`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.v * 100)}
        className="relative h-[130px] w-full cursor-crosshair touch-none rounded-lg border border-white/12 outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060509]"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueHex})`,
        }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          fieldFromPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0) fieldFromPointer(e);
        }}
        onKeyDown={onFieldKey}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_2px_8px_rgba(0,0,0,0.6)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: current }}
        />
      </div>

      {/* hue slider */}
      <input
        type="range"
        min={0}
        max={360}
        step={1}
        value={Math.round(hsv.h)}
        aria-label={`${label}: hue`}
        onChange={(e) => emit({ ...hsvRef.current, h: Number(e.target.value) })}
        className="evermore-hue-slider w-full"
      />

      {/* swatch + hex */}
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid h-9 w-12 shrink-0 place-items-center rounded-md border border-white/15 font-mono text-[9px]"
          style={{ background: current, color: swatchTextDark ? "#060509" : "#FFF0F4" }}
        >
          Aa
        </span>
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[12px] text-[#5C5366]">#</span>
          <input
            id={`${id}-hex`}
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            maxLength={7}
            value={hexText.replace(/^#/, "")}
            aria-label={`${label}: HEX value`}
            aria-invalid={hexInvalid}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
              setHexText("#" + raw);
              setHexInvalid(false);
              if (raw.length === 6 && isValidHex("#" + raw)) {
                const n = normalizeHex("#" + raw)!;
                lastEmitted.current = n;
                setHsv((prev) => hexToHsv(n, prev.h));
                onChange(n);
              }
            }}
            onBlur={commitHex}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitHex();
            }}
            className={`w-full rounded-md border bg-white/[0.03] py-2 pl-7 pr-3 font-mono text-[12px] uppercase tracking-[0.12em] text-[#F5EDF2] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#FF5EAB] ${
              hexInvalid ? "border-[#FF365D]" : "border-white/12 focus:border-white/25"
            }`}
          />
        </div>
      </div>
      {hexInvalid && (
        <p role="alert" className="font-mono text-[10px] text-[#FF365D]">
          invalid hex — use 3 or 6 digits (e.g. FF365D)
        </p>
      )}
    </div>
  );
}
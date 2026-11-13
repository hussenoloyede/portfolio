"use client";

// Chooses the picture for a skill. Four ways:
//   - search the logo library (about 3,700 brand logos) and click one
//   - upload my own image
//   - use one of the simple line icons
//   - no picture: the tile shows its two-letter symbol
//
// The choice travels to the server in a hidden input called logoChoice
// ("keep", "none", "catalogue:<id>" or "icon:<name>"), plus the file input.

import { useEffect, useState, useTransition } from "react";
import { searchLogos, type LogoResult } from "../_lib/logo-actions";

type Props = {
  currentLogoUrl: string | null;
  currentIcon: string | null;
  lineIcons: string[];
  error?: string;
  fileError?: string;
  onPick: (name: string) => void; // lets the form fill in the name for me
};

// Turns SVG text into something an <img> can show without a file.
function svgToImageSrc(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function LogoPicker({ currentLogoUrl, currentIcon, lineIcons, error, fileError, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LogoResult[]>([]);
  const [picked, setPicked] = useState<LogoResult | null>(null);
  const [choice, setChoice] = useState("keep");
  // useTransition marks the search as "in progress" without freezing the input.
  const [searching, startSearch] = useTransition();

  // Search 300ms after the typing stops, so each key press isn't a request.
  useEffect(() => {
    const term = query.trim();
    const timer = setTimeout(() => {
      startSearch(async () => {
        setResults(term.length < 2 ? [] : await searchLogos(term));
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  function pick(logo: LogoResult) {
    setPicked(logo);
    setChoice(`catalogue:${logo.id}`);
    onPick(logo.name);
  }

  const status =
    choice === "keep"
      ? currentLogoUrl
        ? "Using the logo shown here."
        : currentIcon
          ? `Using the "${currentIcon}" line icon.`
          : "No picture yet. The tile shows its symbol."
      : choice === "none"
        ? "No picture. The tile will show its symbol."
        : choice.startsWith("icon:")
          ? `The "${choice.slice(5)}" line icon will be used.`
          : `"${picked?.name}" will be used.`;

  return (
    <div className="a-picker">
      <input type="hidden" name="logoChoice" value={choice} />

      <div className="a-current">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {choice.startsWith("catalogue:") && picked ? <img src={svgToImageSrc(picked.svg)} alt="" /> : choice === "keep" && currentLogoUrl ? <img src={currentLogoUrl} alt="" /> : null}
        <span aria-live="polite">{status}</span>
      </div>

      <label className="a-field">
        <span className="a-label">Find a logo</span>
        <input type="search" className="a-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a tool name: react, docker, figma…" />
        <span className="a-hint">{searching ? "Searching…" : query.trim().length >= 2 && results.length === 0 ? "Nothing found. Try another spelling, or upload your own below." : "Click a result to use it."}</span>
      </label>

      {results.length > 0 && (
        <div className="a-results">
          {results.map((logo) => (
            <button key={logo.id} type="button" className="a-result" aria-pressed={choice === `catalogue:${logo.id}`} onClick={() => pick(logo)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={svgToImageSrc(logo.svg)} alt="" />
              {logo.name}
            </button>
          ))}
        </div>
      )}
      {error && (
        <span className="a-error" role="alert">
          {error}
        </span>
      )}

      <label className="a-field">
        <span className="a-label">Or upload your own</span>
        <input type="file" name="logoFile" accept=".png,.jpg,.jpeg,.webp" className="a-input" />
        <span className="a-hint">PNG, JPEG or WebP, up to 4 MB. A chosen file wins over the options above.</span>
        {fileError && (
          <span className="a-error" role="alert">
            {fileError}
          </span>
        )}
      </label>

      <label className="a-field">
        <span className="a-label">Or use a line icon, or nothing</span>
        <select className="a-select" value={choice.startsWith("icon:") || choice === "none" ? choice : ""} onChange={(event) => setChoice(event.target.value || "keep")}>
          <option value="">(leave as it is)</option>
          {lineIcons.map((name) => (
            <option key={name} value={`icon:${name}`}>
              Line icon: {name}
            </option>
          ))}
          <option value="none">No picture, show the symbol</option>
        </select>
      </label>
    </div>
  );
}

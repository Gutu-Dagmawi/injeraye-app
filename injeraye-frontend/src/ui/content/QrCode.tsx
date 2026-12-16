import { encode } from "uqr";
import { cx } from "@/ui/classNames";
import styles from "./content.module.css";

/**
 * The dark squares of a QR code as one SVG path: each row's runs of dark modules, one module tall. Kept apart so a
 * test can read it.
 */
export function qrPath(value: string): { readonly size: number; readonly path: string } {
  // A screen is never scratched, so the lowest error correction does: fewer, larger squares for the camera.
  const { size, data } = encode(value, { ecc: "L", border: 0 });
  const runs: string[] = [];
  data.forEach((row, y) => {
    let x = 0;
    while (x < size) {
      if (row[x] === true) {
        const start = x;
        while (row[x] === true) x += 1;
        runs.push(`M${String(start)} ${String(y)}h${String(x - start)}v1h-${String(x - start)}z`);
      } else {
        x += 1;
      }
    }
  });
  return { size, path: runs.join("") };
}

export interface QrCodeProps {
  /** What the code holds, such as an authenticator app's `otpauth://` address. */
  readonly value: string;
  /** What the square is for, read by a screen reader. */
  readonly label: string;
}

/** A QR code drawn in the page's ink on white, for a phone's camera to read from the screen. */
export function QrCode({ value, label }: QrCodeProps) {
  const { size, path } = qrPath(value);
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${String(size)} ${String(size)}`} shapeRendering="crispEdges" className={cx(styles.qr)}>
      <path d={path} fill="currentColor" />
    </svg>
  );
}

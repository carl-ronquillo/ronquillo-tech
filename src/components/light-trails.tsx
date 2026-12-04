import { TrailsCanvas } from "@/components/trails-canvas";
import { TrailsFallback } from "@/components/trails-fallback";

/**
 * Fixed, click-through background. The static SVG ribbons are always rendered
 * underneath (they are the fallback for reduced motion, Save-Data and no
 * WebGL); the shader canvas fades in on top once it draws its first frame.
 */
export function LightTrails() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <TrailsFallback />
      <TrailsCanvas />
    </div>
  );
}

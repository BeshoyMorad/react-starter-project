import { useRef, useState } from 'react';
import { hexToHsv, hsvToHex, hexToRgb, rgbToHex } from './colorUtils';
import { defaultInputColorLabels, type InputColorLabels } from './labels';
import { startPointerDrag } from './usePointerDrag';

interface CustomColorPickerProps {
  value: string;
  onValueChange: (value: string) => void;
  testId?: string;
  labels?: InputColorLabels;
}

const fieldClass =
  'flex items-center rounded-md border border-neutral-200 bg-neutral-50 px-1 py-0.5 dark:border-neutral-800 dark:bg-neutral-900';

/** A saturation box, a hue slider and HEX / RGB inputs. */
export function CustomColorPicker({
  value,
  onValueChange,
  testId = 'color-picker',
  labels = defaultInputColorLabels,
}: CustomColorPickerProps) {
  const [hsv, setHsv] = useState(() => hexToHsv(value || '#000000'));
  const [inputMode, setInputMode] = useState<'hex' | 'rgb'>('hex');
  const saturationRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  // A colour from outside moves the handles. The hue is kept for greys and black, which have none.
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value) {
      const next = hexToHsv(value);
      setHsv((current) => ({ ...next, h: next.s > 0.02 && next.v > 0.02 ? next.h : current.h }));
    }
  }

  const emit = (h: number, s: number, v: number) => {
    setHsv({ h, s, v });
    const hex = hsvToHex(h, s, v);
    setSeen(hex);
    onValueChange(hex);
  };

  const pickSaturation = (clientX: number, clientY: number) => {
    const rect = saturationRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    emit(hsv.h, rect.width > 0 ? x / rect.width : 0, rect.height > 0 ? 1 - y / rect.height : 0);
  };

  const pickHue = (clientX: number) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    emit(Math.max(0, Math.min(360, rect.width > 0 ? (x / rect.width) * 360 : 0)), hsv.s, hsv.v);
  };

  const rgb = hexToRgb(value || '#000000');
  const setChannel = (channel: 'r' | 'g' | 'b', raw: string) => {
    const next = { ...rgb, [channel]: Math.max(0, Math.min(255, parseInt(raw, 10) || 0)) };
    onValueChange(rgbToHex(next.r, next.g, next.b));
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={saturationRef}
        data-test-id={`${testId}-saturation-box`}
        className="relative h-28 w-full cursor-crosshair overflow-hidden rounded-md border border-neutral-200 shadow-inner select-none dark:border-neutral-800"
        style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
        onPointerDown={(event) => startPointerDrag(event, pickSaturation)}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
        <div
          className="pointer-events-none absolute size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/40"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: value }}
        />
      </div>

      <div
        ref={hueRef}
        data-test-id={`${testId}-hue-slider`}
        className="relative h-3 w-full cursor-pointer rounded-full border border-neutral-200 shadow-2xs select-none dark:border-neutral-800"
        style={{
          background:
            'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
        }}
        onPointerDown={(event) => startPointerDrag(event, (x) => pickHue(x))}
      >
        <div
          className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-md ring-1 ring-black/30"
          style={{ left: `${(hsv.h / 360) * 100}%` }}
        />
      </div>

      <div className="flex items-center gap-1.5 pt-0.5">
        {inputMode === 'hex' ? (
          <div className="relative flex-1">
            <span className="text-text-caption pointer-events-none absolute inset-y-0 start-2 flex items-center font-mono text-xs select-none">
              #
            </span>
            <input
              key={value}
              defaultValue={(value || '').replace(/^#/, '').toUpperCase()}
              type="text"
              maxLength={6}
              spellCheck={false}
              aria-label={labels.hexValue}
              className="text-text-default focus:border-primary-500 h-7 w-full rounded-md border border-neutral-200 bg-neutral-50 ps-5 pe-2 font-mono text-xs font-semibold uppercase focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:focus:bg-neutral-950"
              onChange={(event) => {
                const raw = event.target.value.trim().replace(/^#/, '');
                if (/^[0-9A-Fa-f]{6}$/.test(raw)) onValueChange(`#${raw.toLowerCase()}`);
              }}
            />
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-3 gap-1">
            {(['r', 'g', 'b'] as const).map((channel) => (
              <div key={channel} className={fieldClass}>
                <span className="text-text-caption pe-0.5 text-[10px] font-semibold">
                  {channel.toUpperCase()}
                </span>
                <input
                  value={rgb[channel]}
                  type="number"
                  min={0}
                  max={255}
                  aria-label={
                    { r: labels.redChannel, g: labels.greenChannel, b: labels.blueChannel }[channel]
                  }
                  className="text-text-default w-full bg-transparent font-mono text-xs outline-none"
                  onChange={(event) => setChannel(channel, event.target.value)}
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="text-text-caption hover:text-text-default flex h-7 items-center rounded-md border border-neutral-200 bg-neutral-50 px-2 font-mono text-[11px] font-medium transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800"
          title={inputMode === 'hex' ? labels.switchToRgb : labels.switchToHex}
          onClick={() => setInputMode((mode) => (mode === 'hex' ? 'rgb' : 'hex'))}
        >
          {inputMode === 'hex' ? 'HEX' : 'RGB'}
        </button>
      </div>
    </div>
  );
}

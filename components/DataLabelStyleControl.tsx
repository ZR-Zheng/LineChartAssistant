import { useId, useRef } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { dataLabelStyle, DEFAULT_PIE_STYLE, pieDataLabelStyle, pieStyle, setDataLabelStyle, setIndividualDataLabelStyle, TEXT_FONTS } from '../chart';
import { VALUE_FONT_SIZE } from '../chartPresentation';
import { pictographLayout, pictographValueLabelSize } from '../pictograph';
import type { ChartDocument, ChartEdit, DataLabelStyle, Datum, TextFont } from '../types';
import ColorPicker from './ColorPicker';
import FontSizeField from './FontSizeField';
import TextEmphasisControls from './TextEmphasisControls';

export default function DataLabelStyleControl({ chart, onEdit, seriesIndex }: {
  chart: ChartDocument; onEdit: ChartEdit; seriesIndex?: number;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const series = seriesIndex === undefined ? undefined : chart.series[seriesIndex];
  const scope = series ? `「${series.name}」的数据标签` : '整张图的数据标签';

  return (
    <>
      <button type="button" ref={trigger} className="button compact" popoverTarget={id} title={scope}>
        <SlidersHorizontal size={15} /> 标签样式
      </button>
      <div id={id} className="data-label-style-menu text-toolbar" popover="auto" role="group" aria-label={scope}
        onToggle={event => {
          if (event.newState !== 'open' || !trigger.current) return;
          const popup = event.currentTarget;
          const anchor = trigger.current.getBoundingClientRect();
          const { clientWidth, clientHeight } = popup.ownerDocument.documentElement;
          const below = anchor.bottom + 6;
          const top = below + popup.offsetHeight <= clientHeight - 8 ? below : anchor.top - popup.offsetHeight - 6;
          popup.style.left = `${Math.max(8, Math.min(anchor.left, clientWidth - popup.offsetWidth - 8))}px`;
          popup.style.top = `${Math.max(8, Math.min(top, clientHeight - popup.offsetHeight - 8))}px`;
        }}>
        <p className="text-toolbar-name" title={scope}>{scope}</p>
        <DataLabelStyleFields chart={chart} onEdit={onEdit} seriesIndex={seriesIndex} />
      </div>
    </>
  );
}

export function DataLabelStyleFields({ chart, onEdit, seriesIndex, datum }: {
  chart: ChartDocument; onEdit: ChartEdit; seriesIndex?: number; datum?: Datum;
}) {
  const targetSeries = datum?.series ?? seriesIndex;
  const series = targetSeries === undefined ? undefined : chart.series[targetSeries];
  const pie = chart.kind === 'pie';
  const individual = datum && series?.dataLabelStyles?.[datum.index];
  const base = pie ? pieDataLabelStyle(pieStyle(chart.style)) : dataLabelStyle(chart.style, series);
  const style = { ...base, ...individual };
  const font = style.font ?? 'system';
  const emphasis = { bold: style.bold ?? chart.kind !== 'pictograph', italic: style.italic ?? false, underline: style.underline ?? false };
  let fallback = pie ? DEFAULT_PIE_STYLE.labelFontSize : VALUE_FONT_SIZE;
  if (chart.kind === 'pictograph') {
    const { plot, vertical } = pictographLayout(chart);
    const thickness = (vertical ? plot.right - plot.left : plot.bottom - plot.top) / chart.categories.length;
    fallback = pictographValueLabelSize(thickness, vertical);
  }
  const candidates = series ? [series] : chart.series;
  const overrides = datum ? [] : candidates.flatMap(item => [
    ...(!pie && seriesIndex === undefined && item.style?.dataLabel ? [item.style.dataLabel] : []),
    ...Object.values(item.dataLabelStyles ?? {}),
  ]);
  const mixed = <Key extends keyof DataLabelStyle>(key: Key, value: DataLabelStyle[Key]) =>
    overrides.some(override => override?.[key] !== undefined && override[key] !== value);
  const mixedFont = mixed('font', font);
  const mixedColor = mixed('color', style.color);
  const ownColor = datum ? individual?.color : !pie && series ? series.style?.dataLabel?.color : style.color;
  const labelPrefix = pie && !datum ? '标签' : '';

  function change(changes: DataLabelStyle) {
    onEdit(current => datum ? setIndividualDataLabelStyle(current, datum, changes) : setDataLabelStyle(current, changes, seriesIndex));
  }

  return <>
    <div className="data-label-style-row">
      <label>{labelPrefix}字体
        <select value={mixedFont ? '' : font} onChange={event => change({ font: event.target.value as TextFont })}>
          {mixedFont && <option value="" disabled>混合</option>}
          {Object.entries(TEXT_FONTS).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
        </select>
      </label>
      <FontSizeField label={`${labelPrefix}字号`} value={style.size} fallback={fallback} mixed={mixed('size', style.size ?? fallback)}
        min={pie ? 10 : undefined} max={pie ? 22 : undefined} onChange={size => change({ size })}
        onAutomatic={() => change({ size: undefined })} />
    </div>
    <div className="data-label-style-row">
      <TextEmphasisControls style={emphasis} mixed={key => mixed(key, emphasis[key])} onChange={change} />
      <div className="color-field"><span>字色</span>
        <ColorPicker label="标签文字颜色" value={style.color ?? '#485861'} mixed={mixedColor || !style.color} onChange={color => change({ color })} />
      </div>
      <button type="button" className="text-button" disabled={!mixedColor && !ownColor}
        onClick={() => change({ color: undefined })}>{datum || series && chart.style.dataLabel?.color ? '跟随上级' : '自动颜色'}</button>
    </div>
  </>;
}

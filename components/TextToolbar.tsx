import { Trash2, X } from 'lucide-react';
import { AXIS_TITLE_PLACEMENTS, isNote, TEXT_FONTS } from '../chart';
import type { Axis, TextFont, TextStyle, TextTarget, TitlePlacement } from '../types';
import ColorPicker from './ColorPicker';
import TextEmphasisControls from './TextEmphasisControls';
import FontSizeField from './FontSizeField';

interface Props {
  target: TextTarget;
  style: TextStyle;
  onChange: (changes: Partial<TextStyle>) => void;
  onClose?: () => void;
  onDelete?: () => void;
  onDeleteCategory?: () => void;
  followPie?: { enabled: boolean; onToggle: () => void };
  titlePlacement?: { axis: Axis; value: TitlePlacement; onChange: (value: TitlePlacement) => void };
}

function TextToolbar({ target, style, onChange, onClose, onDelete, onDeleteCategory, titlePlacement, followPie }: Props) {
  const name = typeof target === 'number' ? '类别标签' : isNote(target) ? '文字标注' : {
    title: '图表标题', xLabel: '横轴标题', yLabel: '纵轴标题',
  }[target];
  const removeLabel = isNote(target) ? '删除文字标注' : `隐藏${name}`;
  return (
    <div key={target} className="drawing-toolbar text-toolbar" role="group" aria-label="文字格式">
      <span className="text-toolbar-name">{name}</span>
      <label>字体
        <select value={style.font} onChange={event => onChange({ font: event.target.value as TextFont })}>
          {Object.entries(TEXT_FONTS).map(([value, font]) => <option key={value} value={value}>{font.label}</option>)}
        </select>
      </label>
      <FontSizeField value={style.size} fallback={style.size} onChange={size => onChange({ size })} />
      <div className="color-field"><span>颜色</span>
        <ColorPicker label="文字颜色" value={style.color} onChange={color => onChange({ color })} />
      </div>
      <TextEmphasisControls style={style} onChange={onChange} />
      {isNote(target) && (
        <label>对齐
          <select value={style.alignment} onChange={event => onChange({ alignment: event.target.value as TextStyle['alignment'] })}>
            <option value="start">左对齐</option><option value="middle">居中</option><option value="end">右对齐</option>
          </select>
        </label>
      )}
      {titlePlacement && (
        <label>轴标题位置
          <select value={titlePlacement.value} onChange={event => titlePlacement.onChange(event.target.value as TitlePlacement)}>
            {Object.entries(AXIS_TITLE_PLACEMENTS[titlePlacement.axis]).map(([value, name]) => <option value={value} key={value}>{name}</option>)}
          </select>
        </label>
      )}
      {followPie && <button className="button compact toolbar-toggle" aria-pressed={followPie.enabled} onClick={followPie.onToggle}>随图移动</button>}
      {onDelete && <button className="icon-button" aria-label={removeLabel} title={removeLabel} onClick={onDelete}><Trash2 size={16} /></button>}
      {onDeleteCategory && <button className="button compact" onClick={onDeleteCategory}>删除整个类别</button>}
      {onClose && <button className="icon-button text-toolbar-close" aria-label="关闭文字格式" title="关闭文字格式"
        onClick={onClose}><X size={17} /></button>}
    </div>
  );
}

export default TextToolbar;

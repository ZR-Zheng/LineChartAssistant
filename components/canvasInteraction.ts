import type { ReactNode, SVGProps } from 'react';
import type { Datum } from '../types';

export type RenderDataLabel = (datum: Datum, text: string, props: SVGProps<SVGTextElement>, children?: ReactNode) => ReactNode;

export type CanvasObjectProps = (key: string, adjustable?: boolean) => {
  'data-canvas-object': string;
  'data-canvas-adjustable'?: string;
  'data-canvas-adjusting'?: string;
  'aria-description'?: string;
  tabIndex: 0 | -1;
};

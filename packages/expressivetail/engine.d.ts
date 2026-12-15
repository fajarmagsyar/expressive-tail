/* Type declarations for engine.js */

export declare const TAU: number;

export type ShapeName =
  | 'circle' | 'cookie4' | 'cookie6' | 'cookie7' | 'cookie9' | 'cookie12' | 'softBurst' | 'sunny'
  | 'pentagon' | 'triangle' | 'clover4' | 'clover8' | 'flower8' | 'burst12' | 'squircle' | 'pill'
  | 'oval' | 'gem' | 'puffy';

export declare const SHAPES: Record<ShapeName, (theta: number) => number>;
export declare const SHAPE_NAMES: ShapeName[];

export declare function radii(name: ShapeName | string): Float32Array;
export declare function blendPath(ra: Float32Array, rb: Float32Array, e: number, cx: number, cy: number, R: number, rot?: number, prec?: number): string;
export declare function shapePath(name: ShapeName | string, cx?: number, cy?: number, r?: number, rot?: number, prec?: number): string;

export interface Spring { T: number; f: (p: number) => number; }
export declare function springFn(stiffness: number, dampingRatio: number): Spring;
export declare function springCSS(stiffness: number, dampingRatio: number, samples?: number): { easing: string; duration: number };
export declare const SPRING: Spring;
export declare const SPRING_SLOW: Spring;
export declare function reducedMotion(): boolean;

export declare function onFrame(fn: (now: number) => void): () => void;
export declare function tween(from: number, to: number, onUpdate: (v: number) => void, spring?: Spring, onDone?: () => void): () => void;

export interface MorphOptions { shape?: ShapeName | string; cx?: number; cy?: number; r?: number; prec?: number; spring?: Spring; }
export interface MorphController {
  readonly shape: string;
  to(next: ShapeName | string, spring?: Spring): void;
  set(next: ShapeName | string): void;
  destroy(): void;
}
export declare function morph(path: SVGPathElement, options?: MorphOptions): MorphController;

export declare const LOADER_SEQUENCE: ShapeName[];
export interface LoaderOptions { cx?: number; cy?: number; r?: number; sequence?: (ShapeName | string)[]; offset?: number; }
export declare function loadingIndicator(path: SVGPathElement, options?: LoaderOptions): () => void;

export interface ProgressController { set(v: number): void; destroy(): void; }
export interface WavyLinearOptions {
  value?: number; indeterminate?: boolean; amplitude?: number; wavelength?: number; stroke?: number; gap?: number; color?: string; track?: string;
}
export declare function wavyLinear(svg: SVGSVGElement, options?: WavyLinearOptions): ProgressController;
export interface WavyCircularOptions {
  value?: number; indeterminate?: boolean; size?: number; radius?: number; amplitude?: number; waves?: number; stroke?: number; color?: string; track?: string;
}
export declare function wavyCircular(svg: SVGSVGElement, options?: WavyCircularOptions): ProgressController;

export declare function smoothPath(pts: [number, number][], tension?: number): string;
export declare function installClipPaths(defs: SVGDefsElement | Element, names?: (ShapeName | string)[]): void;

export declare function initTheme(root?: HTMLElement): boolean;
export declare function setTheme(dark: boolean, root?: HTMLElement): boolean;

export type Placement = 'bottom-start' | 'bottom-end' | 'bottom' | 'top-start' | 'top-end' | 'top' | 'right-start' | 'right-end';
export declare function placeFloating(el: HTMLElement, anchor: Element, opts?: { placement?: Placement; offset?: number; margin?: number }): void;
export declare function trapFocus(container: HTMLElement, opts?: { initial?: HTMLElement | null }): () => void;
export declare function installTooltips(root?: Document | HTMLElement): HTMLDivElement;

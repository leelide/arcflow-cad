import { log } from '@mlightcad/data-model'

import type { AcApDataSourceFile } from './dataSource/AcApDataSource.js'

/** Runtime host capability report exposed by the active container (Web or Tauri). */
export interface ArcFlowRuntimeInfo {
  host: 'tauri' | 'web'
  platform: string
  arch: string
  coreVersion: string
  nativeFs: boolean
  rustDxfInspector: boolean
}

/** Layer metadata returned by the Rust DXF fast scanner (`arcflow-core`). */
export interface ArcFlowDxfLayerSummary {
  name: string
  color: number
  frozen: boolean
  off: boolean
  locked: boolean
}

/** Text style font metadata returned by `arcflow-core`. */
export interface ArcFlowDxfStyleSummary {
  name: string
  fontFile: string
  bigfontFile: string
}

/** Two-dimensional bounding box returned by `arcflow-core`. */
export interface ArcFlowDxfBounds2D {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/** Fast structural summary produced by scanning ASCII DXF bytes in Rust. */
export interface ArcFlowDxfInspectionSummary {
  acadVersion: string | null
  codePage: string | null
  insunits: number | null
  layers: ArcFlowDxfLayerSummary[]
  textStyles: ArcFlowDxfStyleSummary[]
  layoutNames: string[]
  entityCount: number
  modelSpaceEntityCount: number
  paperSpaceEntityCount: number
  viewportCount: number
  entityCounts: Record<string, number>
  bounds2d: ArcFlowDxfBounds2D | null
  byteLen: number
  lineCount: number
  parseMs: number
}

export interface ArcFlowNativePickResult {
  /** Whether a native host handled the pick attempt (`false` in plain browsers). */
  handled: boolean
  file: AcApDataSourceFile | null
}

export interface ArcFlowNativeSaveResult {
  /** Whether a native host handled the save attempt (`false` in plain browsers). */
  handled: boolean
  /** `true` if written to disk; `false` if unsupported or cancelled. */
  saved: boolean
  uri?: string
}

interface TauriInvokeOptions {
  headers?: Record<string, string>
}

interface TauriInternals {
  invoke: <T = unknown>(
    cmd: string,
    args?: unknown,
    options?: TauriInvokeOptions
  ) => Promise<T>
}

type TauriWindow = Window & {
  __TAURI_INTERNALS__?: TauriInternals
}

interface NativePickedFileMeta {
  name: string
  uri: string
}

function getTauriInvoke(): TauriInternals['invoke'] | null {
  if (typeof window === 'undefined') return null
  const invoke = (window as TauriWindow).__TAURI_INTERNALS__?.invoke
  return typeof invoke === 'function' ? invoke : null
}

function toUint8Array(data: string | ArrayBuffer | Uint8Array): Uint8Array {
  if (typeof data === 'string') {
    return new TextEncoder().encode(data)
  }
  if (data instanceof Uint8Array) {
    return data
  }
  return new Uint8Array(data)
}

function toExactArrayBuffer(payload: ArrayBuffer | number[] | Uint8Array): ArrayBuffer {
  if (payload instanceof ArrayBuffer) {
    return payload
  }
  const bytes = payload instanceof Uint8Array ? payload : new Uint8Array(payload)
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}

/**
 * Returns `true` when running inside the Tauri 2 hybrid desktop/mobile WebView.
 */
export function acapIsNativeHost(): boolean {
  return getTauriInvoke() !== null
}

/**
 * Queries the active runtime host capabilities (Tauri native Rust backend vs Browser/PWA).
 */
export async function acapGetNativeRuntimeInfo(): Promise<ArcFlowRuntimeInfo> {
  const invoke = getTauriInvoke()
  if (!invoke) {
    return {
      host: 'web',
      platform: 'browser',
      arch: 'wasm',
      coreVersion: 'web',
      nativeFs: false,
      rustDxfInspector: false
    }
  }
  return invoke<ArcFlowRuntimeInfo>('arcflow_runtime_info')
}

/**
 * Inspects an ASCII DXF byte payload using the Rust `arcflow-core` scanner when inside Tauri.
 * Returns `null` in plain browser mode or when native inspection fails.
 */
export async function acapInspectDxfBytes(
  content: ArrayBuffer | Uint8Array
): Promise<ArcFlowDxfInspectionSummary | null> {
  const invoke = getTauriInvoke()
  if (!invoke) return null

  try {
    return await invoke<ArcFlowDxfInspectionSummary>(
      'arcflow_inspect_dxf_bytes',
      toUint8Array(content)
    )
  } catch (error) {
    log.debug('[ArcFlowNativeBridge] DXF inspection skipped:', error)
    return null
  }
}

/**
 * Attempts to open a CAD drawing using Tauri's native file picker and FS plugin.
 */
export async function acapTryPickNativeCadFile(): Promise<ArcFlowNativePickResult> {
  const invoke = getTauriInvoke()
  if (!invoke) {
    return { handled: false, file: null }
  }

  try {
    const meta = await invoke<NativePickedFileMeta | null>('arcflow_pick_cad_file')
    if (!meta) {
      return { handled: true, file: null }
    }
    const raw = await invoke<ArrayBuffer | number[] | Uint8Array>(
      'arcflow_read_cad_file',
      { uri: meta.uri }
    )
    return {
      handled: true,
      file: {
        name: meta.name,
        content: toExactArrayBuffer(raw)
      }
    }
  } catch (error) {
    log.warn('[ArcFlowNativeBridge] Native file pick failed, falling back to browser picker:', error)
    return { handled: false, file: null }
  }
}

/**
 * Attempts to save CAD bytes natively through Tauri's save dialog and FS plugin.
 */
export async function acapTrySaveNativeCadFile(
  fileName: string,
  content: string | Uint8Array
): Promise<ArcFlowNativeSaveResult> {
  const invoke = getTauriInvoke()
  if (!invoke) {
    return { handled: false, saved: false }
  }

  try {
    const uri = await invoke<string | null>(
      'arcflow_save_cad_file',
      toUint8Array(content),
      {
        headers: {
          'X-ArcFlow-Filename': encodeURIComponent(fileName)
        }
      }
    )
    return uri
      ? { handled: true, saved: true, uri }
      : { handled: true, saved: false }
  } catch (error) {
    log.warn('[ArcFlowNativeBridge] Native file save failed, falling back to browser download:', error)
    return { handled: false, saved: false }
  }
}

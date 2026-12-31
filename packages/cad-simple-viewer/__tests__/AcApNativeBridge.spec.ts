/**
 * @jest-environment jsdom
 */
import {
  acapGetNativeRuntimeInfo,
  acapInspectDxfBytes,
  acapIsNativeHost,
  acapTryPickNativeCadFile,
  acapTrySaveNativeCadFile
} from '../src/app/AcApNativeBridge'

type MockTauriWindow = Window & {
  __TAURI_INTERNALS__?: {
    invoke: jest.Mock
  }
}

describe('AcApNativeBridge', () => {
  afterEach(() => {
    delete (window as MockTauriWindow).__TAURI_INTERNALS__
  })

  it('reports browser fallback behavior when Tauri internals are absent', async () => {
    expect(acapIsNativeHost()).toBe(false)

    const info = await acapGetNativeRuntimeInfo()
    expect(info.host).toBe('web')
    expect(info.nativeFs).toBe(false)
    expect(info.rustDxfInspector).toBe(false)

    expect(await acapInspectDxfBytes(new Uint8Array([1, 2, 3]))).toBeNull()
    expect(await acapTryPickNativeCadFile()).toEqual({
      handled: false,
      file: null
    })
    expect(await acapTrySaveNativeCadFile('plan.dxf', '0\nEOF\n')).toEqual({
      handled: false,
      saved: false
    })
  })

  it('routes pick, read, save, and DXF inspection through Tauri IPC when present', async () => {
    const invoke = jest.fn(async (cmd: string) => {
      if (cmd === 'arcflow_runtime_info') {
        return {
          host: 'tauri',
          platform: 'android',
          arch: 'aarch64',
          coreVersion: '0.1.0',
          nativeFs: true,
          rustDxfInspector: true
        }
      }
      if (cmd === 'arcflow_pick_cad_file') {
        return { name: 'floor.dxf', uri: 'content://docs/floor.dxf' }
      }
      if (cmd === 'arcflow_read_cad_file') {
        return new Uint8Array([65, 66, 67]).buffer
      }
      if (cmd === 'arcflow_save_cad_file') {
        return 'content://docs/saved.dxf'
      }
      if (cmd === 'arcflow_inspect_dxf_bytes') {
        return {
          acadVersion: 'AC1032',
          codePage: 'ANSI_950',
          insunits: 4,
          layers: [],
          textStyles: [],
          layoutNames: ['Model'],
          entityCount: 12,
          modelSpaceEntityCount: 10,
          paperSpaceEntityCount: 2,
          viewportCount: 1,
          entityCounts: { LINE: 10, VIEWPORT: 1 },
          bounds2d: { minX: 0, minY: 0, maxX: 100, maxY: 50 },
          byteLen: 512,
          lineCount: 40,
          parseMs: 0.4
        }
      }
      return null
    })
    ;(window as MockTauriWindow).__TAURI_INTERNALS__ = { invoke }

    expect(acapIsNativeHost()).toBe(true)

    const info = await acapGetNativeRuntimeInfo()
    expect(info.host).toBe('tauri')
    expect(info.platform).toBe('android')

    const picked = await acapTryPickNativeCadFile()
    expect(picked.handled).toBe(true)
    expect(picked.file?.name).toBe('floor.dxf')
    expect(picked.file?.content).toBeDefined()
    expect(Array.from(new Uint8Array(picked.file!.content!))).toEqual([65, 66, 67])

    const saved = await acapTrySaveNativeCadFile('saved 計劃.dxf', '0\nEOF\n')
    expect(saved).toEqual({
      handled: true,
      saved: true,
      uri: 'content://docs/saved.dxf'
    })
    expect(invoke).toHaveBeenCalledWith(
      'arcflow_save_cad_file',
      expect.any(Uint8Array),
      {
        headers: {
          'X-ArcFlow-Filename': encodeURIComponent('saved 計劃.dxf')
        }
      }
    )

    const summary = await acapInspectDxfBytes(new Uint8Array([48, 10]))
    expect(summary?.acadVersion).toBe('AC1032')
    expect(summary?.viewportCount).toBe(1)
  })

  it('does not fall through to browser picker when native dialog is cancelled', async () => {
    const invoke = jest.fn(async (cmd: string) => {
      if (cmd === 'arcflow_pick_cad_file') return null
      if (cmd === 'arcflow_save_cad_file') return null
      return null
    })
    ;(window as MockTauriWindow).__TAURI_INTERNALS__ = { invoke }

    expect(await acapTryPickNativeCadFile()).toEqual({
      handled: true,
      file: null
    })
    expect(await acapTrySaveNativeCadFile('plan.dxf', '0\nEOF\n')).toEqual({
      handled: true,
      saved: false
    })
  })

  it('infers .dwg/.dxf/.svg extensions for extensionless Android content URIs and falls back to plugin:dialog|open', async () => {
    const invoke = jest.fn(async (cmd: string) => {
      if (cmd === 'arcflow_pick_cad_file') {
        throw new Error('fallback test')
      }
      if (cmd === 'plugin:dialog|open') {
        return 'content://com.android.providers.downloads.documents/document/msf%3A12345'
      }
      if (cmd === 'arcflow_read_cad_file') {
        return new TextEncoder().encode('AC1032\u0000\u0000').buffer
      }
      return null
    })
    ;(window as MockTauriWindow).__TAURI_INTERNALS__ = { invoke }

    const picked = await acapTryPickNativeCadFile()
    expect(picked.handled).toBe(true)
    expect(picked.error).toBeUndefined()
    expect(picked.file?.name).toBe('12345.dwg')
    expect(invoke).toHaveBeenCalledWith('plugin:dialog|open', {
      options: { multiple: false, directory: false }
    })
  })
})

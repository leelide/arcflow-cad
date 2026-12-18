/**
 * Opt into GPL LibreDWG DWG parsing for this example app.
 * `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor` do not register a
 * DWG converter by default.
 */
import {
  AcDbDatabaseConverterManager,
  AcDbFileType,
  AcDbOpenDatabaseError,
  type AcDbParsingTaskResult,
  type AcDbWorkerErrorCode,
  type AcDbWorkerResult
} from '@mlightcad/data-model'
import { AcDbLibreDwgConverter } from '@mlightcad/libredwg-converter'

interface LibreDwgWorkerMessage {
  id?: string
  success?: boolean
  data?: unknown
  error?: string
  errorCode?: AcDbWorkerErrorCode
}

const TINY_DXF_WARMUP_BYTES = new TextEncoder().encode(
  '  0\nSECTION\n  2\nHEADER\n  0\nENDSEC\n  0\nEOF\n'
)

/**
 * Reuses a single LibreDWG parser Web Worker across drawing opens so the
 * ~7.8 MB WASM module stays compiled instead of re-instantiating per open.
 */
class PersistentLibreDwgConverter extends AcDbLibreDwgConverter {
  private worker: Worker | null = null
  private nextTaskId = 0
  private taskQueue: Promise<void> = Promise.resolve()
  private hasParsedDrawing = false
  private warmupPromise: Promise<void> | null = null

  protected override async parse(data: ArrayBuffer, timeout?: number) {
    const effectiveConfig = this.config
    if (!effectiveConfig.useWorker || !effectiveConfig.parserWorkerUrl) {
      throw new Error('dwg converter can run in web worker only!')
    }
    if (typeof Worker !== 'function') {
      return await super.parse(data, timeout)
    }

    this.hasParsedDrawing = true
    const resolvedTimeout = this.getParserWorkerTimeout(data, timeout)
    const result = await this.enqueueWorkerTask<AcDbParsingTaskResult<never>>(
      effectiveConfig.parserWorkerUrl,
      data,
      resolvedTimeout
    )
    AcDbOpenDatabaseError.throwOnWorkerParseFailure(result)
    if (!result.data) {
      throw new Error('LibreDWG parser worker returned an empty result.')
    }
    return result.data
  }

  /**
   * Compiles LibreDWG WASM inside the persistent worker during idle time so
   * the first user DWG/DXF worker parse skips cold module instantiation.
   */
  public warmup(): Promise<void> {
    if (
      this.hasParsedDrawing ||
      !this.config.useWorker ||
      !this.config.parserWorkerUrl ||
      typeof Worker !== 'function'
    ) {
      return Promise.resolve()
    }
    if (this.warmupPromise) {
      return this.warmupPromise
    }
    const copy = TINY_DXF_WARMUP_BYTES.slice().buffer
    this.warmupPromise = this.enqueueWorkerTask(
      this.config.parserWorkerUrl,
      copy,
      30_000
    ).then(
      () => undefined,
      () => undefined
    )
    return this.warmupPromise
  }

  public disposeWorker(): void {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }

  private getOrCreateWorker(workerUrl: string | URL): Worker {
    if (!this.worker) {
      this.worker = new Worker(workerUrl, { type: 'module' })
    }
    return this.worker
  }

  private enqueueWorkerTask<TOutput>(
    workerUrl: string | URL,
    input: ArrayBuffer,
    timeoutMs: number
  ): Promise<AcDbWorkerResult<TOutput>> {
    const run = this.taskQueue.then(
      () => this.executeWorkerTask<TOutput>(workerUrl, input, timeoutMs),
      () => this.executeWorkerTask<TOutput>(workerUrl, input, timeoutMs)
    )
    this.taskQueue = run.then(
      () => undefined,
      () => undefined
    )
    return run
  }

  private executeWorkerTask<TOutput>(
    workerUrl: string | URL,
    input: ArrayBuffer,
    timeoutMs: number
  ): Promise<AcDbWorkerResult<TOutput>> {
    const startTime = Date.now()
    const taskId = `libredwg_${++this.nextTaskId}_${startTime}`
    const worker = this.getOrCreateWorker(workerUrl)

    return new Promise<AcDbWorkerResult<TOutput>>(resolve => {
      let settled = false

      const cleanup = () => {
        clearTimeout(timer)
        worker.removeEventListener('message', onMessage)
        worker.removeEventListener('error', onError)
        worker.removeEventListener('messageerror', onMessageError)
      }

      const fail = (message: string, errorCode?: AcDbWorkerErrorCode) => {
        if (settled) return
        settled = true
        cleanup()
        // Drop timed-out/crashed WASM workers so subsequent opens start clean.
        this.disposeWorker()
        resolve({
          success: false,
          error: message,
          errorCode,
          duration: Date.now() - startTime
        })
      }

      const onMessage = (event: MessageEvent<LibreDwgWorkerMessage>) => {
        const msg = event.data
        if (!msg || msg.id !== taskId || settled) return
        settled = true
        cleanup()
        if (!msg.success && msg.errorCode === 'worker_oom') {
          this.disposeWorker()
        }
        resolve({
          success: Boolean(msg.success),
          data: msg.data as TOutput | undefined,
          error: msg.error,
          errorCode: msg.errorCode,
          duration: Date.now() - startTime
        })
      }

      const onError = (event: ErrorEvent) => {
        fail(`Worker error: ${event.message || 'unknown error'}`)
      }

      const onMessageError = () => {
        fail('Worker message deserialization failed')
      }

      const timer = setTimeout(() => {
        fail(`Worker operation timed out after ${timeoutMs}ms`, 'worker_timeout')
      }, timeoutMs)

      worker.addEventListener('message', onMessage)
      worker.addEventListener('error', onError)
      worker.addEventListener('messageerror', onMessageError)
      worker.postMessage({ id: taskId, input }, [input])
    })
  }
}

let registeredWorkerUrl: string | null = null
let registeredConverter: PersistentLibreDwgConverter | null = null

export function registerLibreDwgConverter(parserWorkerUrl: string): void {
  if (registeredConverter && registeredWorkerUrl === parserWorkerUrl) {
    return
  }
  registeredConverter?.disposeWorker()
  const converter = new PersistentLibreDwgConverter({
    convertByEntityType: false,
    useWorker: true,
    parserWorkerUrl
  })
  registeredWorkerUrl = parserWorkerUrl
  registeredConverter = converter
  AcDbDatabaseConverterManager.instance.register(AcDbFileType.DWG, converter)
}

export function warmupLibreDwgConverter(): Promise<void> {
  return registeredConverter?.warmup() ?? Promise.resolve()
}

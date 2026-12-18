const preloadedFileBuffers = new WeakMap<File, Promise<ArrayBuffer>>()

/**
 * Starts reading a local `File` into an `ArrayBuffer` early so document open
 * can consume the already-buffered bytes instead of waiting for `FileReader`.
 */
export function acapPreloadFileBuffer(file: File): Promise<ArrayBuffer> {
  const existing = preloadedFileBuffers.get(file)
  if (existing) {
    return existing
  }
  const pending = file.arrayBuffer().catch(error => {
    if (preloadedFileBuffers.get(file) === pending) {
      preloadedFileBuffers.delete(file)
    }
    throw error
  })
  // Suppress unhandled rejection noise if preloading fails before consumption.
  pending.catch(() => {})
  preloadedFileBuffers.set(file, pending)
  return pending
}

/**
 * Consumes and clears any preloaded `ArrayBuffer` for `file`, falling back to
 * `file.arrayBuffer()` when no preload was started.
 *
 * The cached entry is deleted on consumption because downstream workers may
 * transfer and detach the returned `ArrayBuffer`.
 */
export function acapConsumeFileBuffer(file: File): Promise<ArrayBuffer> {
  const pending = preloadedFileBuffers.get(file)
  if (pending) {
    preloadedFileBuffers.delete(file)
    return pending
  }
  return file.arrayBuffer()
}

import {
  AcApDocManager,
  acapIsNativeHost,
  acapTrySaveNativeCadFile
} from '../../app/index.js'
import { eventBus } from '../../editor/index.js'
import { AcApI18n } from '../../i18n/index.js'

/**
 * Utility class for exporting the current CAD drawing to DXF format.
 */
export class AcApDxfConvertor {
  /**
   * Exports the current drawing database to a DXF file and downloads it via
   * browser download (or delegates to the async native save dialog when called
   * via {@link convertAsync}).
   *
   * @returns The exported DXF filename
   */
  convert(): string {
    const { dxfContent, fileName } = this.serializeCurrentDrawing()
    if (acapIsNativeHost()) {
      void this.saveInBackground(dxfContent, fileName)
      return fileName
    }
    this.createFileAndDownloadIt(dxfContent, fileName)
    this.emitSavedNotification(fileName)
    return fileName
  }

  /**
   * Exports the current drawing database to a DXF file, preferring the Tauri
   * native save dialog when running inside the desktop/mobile shell.
   *
   * @returns The saved DXF filename (or empty string if user cancelled)
   */
  async convertAsync(): Promise<string> {
    const { dxfContent, fileName } = this.serializeCurrentDrawing()
    const nativeResult = await acapTrySaveNativeCadFile(fileName, dxfContent)
    if (nativeResult.handled) {
      if (nativeResult.saved) {
        this.emitSavedNotification(fileName)
        return fileName
      }
      return ''
    }
    this.createFileAndDownloadIt(dxfContent, fileName)
    this.emitSavedNotification(fileName)
    return fileName
  }

  private async saveInBackground(
    dxfContent: string | Uint8Array,
    fileName: string
  ) {
    const nativeResult = await acapTrySaveNativeCadFile(fileName, dxfContent)
    if (nativeResult.handled) {
      if (nativeResult.saved) {
        this.emitSavedNotification(fileName)
      }
      return
    }
    this.createFileAndDownloadIt(dxfContent, fileName)
    this.emitSavedNotification(fileName)
  }

  private serializeCurrentDrawing() {
    const document = AcApDocManager.instance.curDocument
    const dxfContent = document.database.dxfOut(undefined, 6)
    const baseName = this.getBaseName(document.fileName || document.docTitle)
    return {
      dxfContent,
      fileName: `${baseName}.dxf`
    }
  }

  private emitSavedNotification(fileName: string) {
    eventBus.emit('document-saved', { fileName })
    const template = AcApI18n.t('main.message.savedDxf', {
      fallback: 'Saved drawing file "{fileName}".'
    })
    eventBus.emit('message', {
      message: template.replace('{fileName}', fileName),
      type: 'success'
    })
  }

  private createFileAndDownloadIt(
    dxfContent: string | Uint8Array,
    fileName: string
  ) {
    const blobPart: BlobPart =
      typeof dxfContent === 'string' ? dxfContent : new Uint8Array(dxfContent)
    const dxfBlob = new Blob([blobPart], {
      type: 'application/dxf;charset=utf-8'
    })
    const url = URL.createObjectURL(dxfBlob)
    const downloadLink = document.createElement('a')
    downloadLink.href = url
    downloadLink.download = fileName
    document.body.appendChild(downloadLink)
    downloadLink.click()
    document.body.removeChild(downloadLink)
    URL.revokeObjectURL(url)
  }

  private getBaseName(fileName: string) {
    const normalizedName = fileName?.trim() || 'drawing'
    return normalizedName.replace(/\.[^.]+$/, '') || 'drawing'
  }
}

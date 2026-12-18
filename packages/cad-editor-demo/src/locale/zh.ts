export default {
  command: {
    ACAD: {
      quit: {
        description: '結束應用程式並關閉所有開啟的圖面'
      },
      exit: {
        description: '結束應用程式並關閉所有開啟的圖面'
      }
    }
  },

  example: {
    fileUpload: {
      productMark: 'AF',
      productName: 'ArcFlow',
      productAccent: 'CAD',
      versionTag: 'v{version}',
      title: '流暢精準的 DWG / DXF 雙模式 CAD 工作台',
      subtitle: '本機高速解析渲染，支援桌面完整版與平板手勢觸控即時切換',
      fontCdnNotice:
        '如果您所在的國家或地區存在網路訪問限制，請記得開啟 VPN。預設字庫檔案托管在 GitHub 上，網路受限時訪問字型會非常慢，可能導致開啟圖面緩慢或圖面中的文字無法正常顯示。',
      newDrawing: '新增圖面',
      or: '或',
      dropFile: '拖放檔案或',
      browse: '瀏覽',

      language: '語言',
      installApp: '安裝成 App',
      github: '開源核心致謝 (MLightCAD)',
      copyright: '© ArcFlow · 核心技術基於開源 MLightCAD (MIT)',

      tagline: '桌面精準 · 平板流暢',
      navLabel: '主導航',
      navHome: '首頁',
      navOptions: '選項',
      collapseSidebar: '收起側欄',
      expandSidebar: '展開側欄',
      openDrawing: '開啟圖面...',
      recentTitle: '最近開啟',
      recentEmpty: '還沒有開啟過圖面',
      draftFoundTitle: '偵測到尚未儲存的編輯草稿：{fileName}',
      draftSavedAt: '自動暫存時間：{time}',
      draftRecover: '恢復繼續編輯',
      draftDownload: '下載備份 (.dxf)',
      draftDiscard: '捨棄暫存',
      recentClear: '清空記錄',
      recentLocal: '本機檔案',
      recentRemove: '從列表中移除',
      recentMore: '更多操作',
      recentBrowserHint:
        '目前瀏覽器無法在重新整理後自動重新開啟「最近開啟」中的本機檔案。請使用 Chrome 或 Edge（支援 File System Access API），或在提示時重新選擇檔案。',
      groupDisplay: '顯示',
      groupPerformance: '效能',
      groupInterface: '介面',
      groupTablet: '平板與手勢',
      workspaceMode: '操作模式',
      workspaceAuto: '自動',
      workspaceAutoHint: '依裝置與螢幕尺寸自動判斷',
      workspaceDesktop: '桌面版',
      workspaceDesktopHint: '完整功能區與鍵鼠操作介面',
      workspaceTablet: '平板版',
      workspaceTabletHint: '極簡畫布、情境圓盤與觸控手勢',
      tabletRadialDisc: '浮動圓盤按鈕',
      tabletRadialDiscHint:
        '依是否選取物件自動切換 A / B 盤的扇形快捷輪盤',
      tabletGestures: '觸控捷徑手勢',
      tabletGesturesHint:
        '雙指輕點復原、三指輕點重做、空白處雙擊全圖縮放',
      tabletPenOnly: '純筆繪圖防誤觸',
      tabletPenOnlyHint:
        '開啟後手指僅平移與縮放，僅接受手寫筆點選與繪圖',
      groupMouse: '滑鼠',
      groupOsnap: '物件鎖點',
      optionsLead: '這些設定在下次開啟圖面時生效。',
      colorTheme: '顏色主題',
      themeDark: '深色',
      themeLight: '淺色',
      themeDarkHint: '深色畫布介面',
      themeLightHint: '淺色畫布介面',
      showCommandLine: '命令列',
      showCoordinate: '座標',
      showEntityInfo: '懸停提示',
      showEntityInfoHint: '游標在物件上停留時顯示圖元資訊',
      showLanguageSelector: '語言選單',
      showRibbon: '功能區',
      showToolbar: '工具列',
      showShortcutToolbar: '快捷工具列',
      showShortcutToolbarHint: '在手機和平板上顯示復原、重做和刪除',
      showViewCubeCompass: 'ViewCube 指南針',
      showViewCubeCompassHint: '在桌面端模型空間的 ViewCube 周圍顯示指南針',
      showStats: '效能統計',
      simulatedMouse: '觸摸取點',
      simulatedMouseOn: '十字游標',
      simulatedMouseOff: '指尖',
      simulatedMouseHint: '十字游標在指尖上方取樣；指尖模式則取觸摸點',
      osnapPerpendicular: '垂足',
      osnapTangent: '切點',
      osnapCentroid: '幾何中心',
      osnapHint: '繪圖時十字游標可以鎖點的幾何點',

      openOptions: '開啟選項',

      initialView: '初始視圖',
      auto: '自動',
      autoHint: '根據訪問模式決定',
      extents: '範圍',
      extentsHint: '縮放到整圖',
      saved: '儲存的視圖',
      savedHint: 'AutoCAD 儲存的視圖',

      accessMode: '訪問模式',
      read: '唯讀',
      readHint: '僅查看',
      review: '審閱',
      reviewHint: '查看和審閱',
      write: '可寫',
      writeHint: '完整權限',

      textRendering: '文字渲染',
      worker: '工作執行緒',
      workerHint: '更快，占用更多記憶體',
      mainThread: '主執行緒',
      mainThreadHint: '更慢，占用更少記憶體',

      progressive: '漸進顯示',
      progressiveRendering: '漸進渲染',
      on: '開',
      progressiveOnHint:
        '解析與轉換完成前鎖定介面；之後可平移縮放，場景繼續載入',
      off: '關',
      progressiveOffHint: '圖元和文字都轉換完成後再顯示',

      nonPlottable: '不列印圖層',
      nonPlottableLayers: '不列印圖層',
      hide: '隱藏',
      hideHint: 'Web 查看器預設',
      show: '顯示',
      showHint: 'AutoCAD 編輯器語義',

      curveQuality: '曲線精度',
      navigationQuality: '平移和三維動態觀察',
      navigationPerformance: '效能優先',
      navigationBalanced: '均衡',
      navigationFullDetail: '品質優先',
      navigationPerformanceHint: '導航時隱藏微小細節，停止後恢復顯示',
      navigationBalancedHint: '導航時僅隱藏極小的細節',
      navigationFullDetailHint: '平移和三維動態觀察時保留完整細節',
      curveDraft: '省記憶體',
      curveDraftHint: '頂點更少，檔案更小',
      curveStandard: '標準',
      curveStandardHint: '均衡（整圓約 100 邊）',
      curveHigh: '高精度',
      curveHighHint: '曲線更光滑，占用更多記憶體',

      paperSpaceBackground: '圖紙空間背景',
      paperSpaceWhite: '白色',
      paperSpaceWhiteHint: '桌面 CAD / 列印預覽',
      paperSpaceBlack: '黑色',
      paperSpaceBlackHint: 'Web 查看器常用',

      export: '匯出',
      exportEnable: '啟用',
      exportEnableHint: '允許 DXF/HTML/PDF/SVG/PNG 匯出',
      exportDisable: '停用',
      exportDisableHint: '隱藏匯出命令與 File 選單項',

      invalidFileType: '檔案類型無效，請上傳 DWG 或 DXF 檔案。'
    }
  }
}

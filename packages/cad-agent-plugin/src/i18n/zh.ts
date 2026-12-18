/**
 * Chinese UI strings for the CAD Agent panel.
 *
 * Flat keys under `main.toolPalette.agent` (merged into {@link AcApI18n}).
 * Keys must stay in sync with {@link agentEn}.
 */
export const agentZh = {
  tab: '智慧助手',
  title: 'CAD 智慧助手',
  settings: '設定',
  clear: '新對話',
  close: '關閉',
  model: '模型',
  emptyHint: '描述要繪製的內容，或附加參考圖片（草圖、截圖、平面圖等）。',
  toolPrefix: '工具',
  copyTool: '複製工具調用（輸入與輸出）',
  toolCopied: '已複製',
  copyMessage: '複製訊息',
  messageCopied: '已複製',
  editMessage: '編輯訊息',
  cancelEdit: '取消',
  resendMessage: '傳送',
  relativeTimeJustNow: '剛剛',
  relativeTimeSeconds: '{n} 秒前',
  relativeTimeMinutes: '{n} 分鐘前',
  relativeTimeHours: '{n} 小時前',
  relativeTimeDays: '{n} 天前',
  queuedSendNow: '立即傳送',
  queuedEdit: '編輯',
  queuedDelete: '刪除',
  inputPlaceholder: '描述你的需求…',
  attachImage: '新增圖片',
  showContextUsage: '顯示上下文用量',
  contextUsage: '上下文用量',
  contextUsageDetail: '{percent}% · {used} / {limit}',
  contextUsageFull: '{percent}% 已用',
  contextUsageTokens: '~{used} / {limit} 令牌',
  contextUsageEstimated: '估算視窗',
  contextUsageEstimateNote:
    '相對於本機估算的模型上下文視窗，並非服務商的硬性上限。',
  contextUsageSystemPrompt: '系統提示',
  contextUsageToolDefinitions: '工具定義',
  contextUsageImages: '圖片',
  contextUsageConversation: '對話',
  removeAttachment: '移除',
  imageAlt: '附加圖片',
  imageOnlyRequest: '請分析附圖，並根據圖片幫我繪製 CAD 圖面。',
  prepareImageFailed: '圖片處理失敗，請嘗試更小的 PNG 或 JPEG。',
  errorTitle: '請求出錯',
  dismissError: '關閉',
  send: '傳送',
  stop: '停止',
  working: '處理中…',
  thinking: '思考中',
  agentMode: 'Agent 模式',
  agentModeSimple: '簡單模式',
  agentModeHighInference: '高推理模式',
  agentModeSimpleHint:
    '預設。速度快 — 優先用測量 API 自檢，可選用截圖；不做自動視覺驗證。',
  agentModeHighInferenceHint:
    '複雜任務可選。產生後用截圖 + 視覺模型自動驗證（最多 5 輪）。需使用支援視覺的模型。',
  highInferenceRequiresVision: '高推理模式需要使用支援視覺的模型。',
  verificationTitle: '圖面驗證',
  verifying: '正在將圖面截圖與您的需求和參考圖進行比對…',
  verificationPassed: '驗證透過 — 圖面符合需求。',
  verificationFailed: '驗證未透過 — 發現以下問題：',
  verificationSkipped: '已跳過驗證',
  verificationError: '驗證出錯',
  verificationContinuing: '繼續最佳化圖面…',
  verificationMaxAttempts: '已達到最大驗證次數，仍未透過驗證。',
  referenceImages: '參考圖片',
  drawingScreenshot: '目前圖面截圖',
  missingApiKey: '請先在設定中配置 API Key 後再傳送訊息。',
  toolsSummary: '已執行 {count} 個工具',
  toolsRunning: '正在執行工具（{count}）…',
  toolsFailed: '{count} 個失敗',
  taskPrompts: '建議任務',
  taskPromptsTitle: '常用任務',
  taskCategoryExtract: '資訊提取',
  taskCategoryStats: '統計',
  taskCategoryModify: '修改',
  taskCategoryCreate: '建立',
  taskCategoryReview: '審核',
  taskDrawingOverviewTitle: '圖面概覽',
  taskDrawingOverviewPrompt:
    '總結目前開啟的圖面：範圍（extents）、可識別的單位制、圖層列表，以及圖面內容的簡要說明。請查詢圖面，不要重畫。',
  taskExtractTextTitle: '提取文字與標題欄',
  taskExtractTextPrompt:
    '提取目前圖面中所有可讀文字，包括標題欄欄位（如有）。可按圖層或區域分組，並清晰列出各項內容。',
  taskListDimensionsTitle: '列出尺寸標註',
  taskListDimensionsPrompt:
    '尋找目前圖面中的尺寸標註圖元，列出測量值、關聯文字和大致位置，並總結明顯缺失或不一致的尺寸。',
  taskEntityStatsTitle: '圖元數量統計',
  taskEntityStatsPrompt:
    '按類型和圖層統計目前圖面中的圖元數量。優先使用彙總查詢（計數 / 按圖塊統計），不要匯出全部圖元。用緊湊表格或條目呈現。',
  taskLayerReportTitle: '圖層使用報告',
  taskLayerReportPrompt:
    '報告目前圖面的圖層情況：名稱、開關、凍結、顏色、線型，以及各圖層大致圖元數量。標出空圖層、未使用或命名異常的圖層。',
  taskOrganizeLayersTitle: '按圖層整理',
  taskOrganizeLayersPrompt:
    '為目前圖面提出並應用合理的圖層組織（例如牆、門、文字、尺寸、家具）。將放錯圖層的圖元移到合適圖層，必要時建立缺失圖層，並說明改動。',
  taskCleanupDrawingTitle: '清理圖面',
  taskCleanupDrawingPrompt:
    '檢查目前圖面中常見的清理問題（零長度幾何、可檢測的重複重疊圖元、空文字、未使用圖層），安全可修的請修復。總結已處理項和需人工確認的項。',
  taskAutoDimensionTitle: '自動標註',
  taskAutoDimensionPrompt:
    '對目前開啟的圖面自動標註：先檢查單位、圖層、已有尺寸以及直線/聚合線/圓/圓弧等幾何。在 DIM 圖層用 tx.drawDim* 建立真實尺寸（外包尺寸、邊長、直徑、半徑），跳過已有標註的特徵，不要用線段加文字偽裝尺寸。用 cad.measure 核對後，報告新增、跳過和無法標註的項。若我指定了範圍（例如只標孔），按該範圍執行；否則標註整張圖面。',
  taskDrawDimensionedRectTitle: '繪製帶尺寸的矩形',
  taskDrawDimensionedRectPrompt:
    '繪製一個 1000 × 600（圖面單位）的閉合矩形，左下角在 (0, 0)。為寬度和高度新增水平和垂直尺寸標註。幾何與尺寸使用清晰的圖層。',
  taskCreateTitleBlockTitle: '建立標題欄',
  taskCreateTitleBlockPrompt:
    '在模型空間（或已有配置的圖紙空間）建立一個簡易 A3 風格標題欄：外框、圖名、圖號、比例、日期、繪製人等占位欄位。幾何放在專用圖層。',
  taskFromReferenceTitle: '根據參考圖繪製',
  taskFromReferencePrompt:
    '我將附加一張參考圖（草圖、截圖或平面圖）。請仔細分析，並按正確比例重建二維 CAD 幾何，分好圖層，可見尺寸一併標註。僅在關鍵尺寸無法判斷時再詢問我。',
  taskRedrawFromImageTitle: '將圖片重繪為可編輯圖面',
  taskRedrawFromImagePrompt:
    '我將附加一張圖面圖片（掃描件、照片或截圖）。請使用 cad.redraw 將其重繪為可編輯的 CAD 圖面：選擇重繪配置（除非圖片缺少單位或比例，否則使用 general），根據可讀尺寸對每個視圖進行標定（每個 spec 都需要像素↔CAD 標定，以便 compare 能執行），並將每個數值標記為 known、scaled、inferred 或 unreadable。在標準圖層上重繪幾何圖形、尺寸標註、文字、引線和表格。若圖片中有圖框或標題欄，請先用純文字回復問我一次是否一併繪製圖框，並等我回答後再調用 execute_cad_script / cad.redraw.draw。不要預設單位為毫米。之後按 validate → draw → inspect → cad.redraw.compare 執行，最後給出狀態（pass / pass_with_warnings / needs_review / blocked / fail）、compare 判定、所用標定以及尚未解決的假設。',
  taskDraftingReviewTitle: '製圖品質審核',
  taskDraftingReviewPrompt:
    '審核目前圖面的製圖品質：文字高度是否不一致、尺寸是否可能與幾何不符、注釋是否重疊、本應分層卻在 0 層的圖元、視圖是否不完整等。按嚴重程度列出問題；除非我要求，否則僅修復明確且安全的問題。',
  taskLayerStandardsTitle: '圖層命名規範檢查',
  taskLayerStandardsPrompt:
    '按常見 CAD 約定檢查圖層名稱、顏色與用法。提出更清晰的命名方案，並在總結擬議改動後可選地重命名/重設顏色。'
} as const

export default {
  ACAD: {
    '3dorbit': {
      description: '在三維空間中約束軌道旋轉視圖'
    },
    '-hatch': {
      description: '透過命令列選項建立填充線，不顯示 Ribbon 介面'
    },
    '-layer': {
      description: '透過命令列選項管理圖層'
    },
    about: {
      description: '顯示 mlightcad 產品資訊'
    },
    options: {
      description: '自訂程式設定'
    },
    acadver: {
      description: '存儲圖形數據庫版本標識符（唯讀）'
    },
    annoallvisible: {
      description: '控制不支援目前注釋比例的注釋性物件是否顯示'
    },
    angbase: {
      description: '設定目前 UCS 中 0 度的基準角方向'
    },
    angdir: {
      description: '設定正角度的方向為順時針或逆時針'
    },
    array: {
      description: '建立矩形、環形或路徑圖案的物件複本',
      prompt: '選擇物件'
    },
    '-array': {
      description: '透過命令列選項建立陣列（矩形、環形或路徑）',
      prompt: '選擇物件'
    },
    arrayrect: {
      description: '建立選定物件的矩形陣列',
      prompt: '選擇物件'
    },
    arraypolar: {
      description: '繞中心點建立選定物件的環形陣列',
      prompt: '選擇物件'
    },
    arraypath: {
      description: '沿路徑建立選定物件的陣列',
      prompt: '選擇物件'
    },
    arrayedit: {
      description: '編輯關聯陣列物件及其源項目',
      prompt: '選擇陣列'
    },
    arrayclose: {
      description: '儲存或放棄對陣列源物件的更改並結束陣列編輯狀態'
    },
    arrayassociativity: {
      description: '控制新增陣列是否預設為關聯（0 = 否，1 = 是）'
    },
    arrayeditstate: {
      description: '指示圖形是否處於陣列源編輯狀態（唯讀）'
    },
    arraytype: {
      description: '設定 ARRAY 的預設類型（0 = 矩形，1 = 路徑，2 = 環形）'
    },
    arc: {
      description: '建立圓弧'
    },
    aunits: {
      description: '設定角度顯示格式'
    },
    auprec: {
      description: '設定角度顯示精度（小數位數），與 AUNITS 配合使用'
    },
    bmpout: {
      description: '匯出為 BMP 圖片'
    },
    cannoscale: {
      description: '設定目前注釋比例名稱'
    },
    cdxf: {
      description: '匯出目前圖面為DXF格式'
    },
    cpdf: {
      description: '匯出目前圖面為PDF格式'
    },
    '-cpdf': {
      description: '使用命令列選項將目前圖面匯出為PDF'
    },
    cecolor: {
      description: '設定新建立物件的目前預設顏色'
    },
    celtscale: {
      description: '控制新建立物件的線型比例系數'
    },
    celtype: {
      description: '設定新建立物件的線型'
    },
    celweight: {
      description: '設定新建立物件的預設線寬'
    },
    cetransparency: {
      description: '設定新建立物件的透明度'
    },
    cachefont: {
      description: '將本機字型檔案快取到 IndexedDB 以供文字渲染使用'
    },
    circle: {
      description: '使用圓心和半徑建立圓'
    },
    clayer: {
      description: '設定新增物件和編輯操作所使用的目前圖層'
    },
    cmleaderstyle: {
      description: '設定目前多重引線樣式名稱'
    },
    cmlscale: {
      description: '控制複線的整體寬度'
    },
    cmlstyle: {
      description: '設定目前複線樣式名稱'
    },
    colortheme: {
      description: '控制使用者介面的顏色主題（深色或淺色）'
    },
    commandpreview: {
      description: '控制是否顯示某些命令的可能結果預覽'
    },
    commandline: {
      description: '顯示命令列視窗'
    },
    commandlinehide: {
      description: '隱藏命令列視窗'
    },
    comparehatch: {
      description: '控制圖形比較時是否包含圖案填充物件'
    },
    compareprops: {
      description: '控制哪些非幾何性質更改會被識別為圖形差異'
    },
    comparercmargin: {
      description: '設定比較圖形中變更集邊界與修訂雲線之間的偏移'
    },
    comparetext: {
      description: '控制圖形比較時是否包含文字物件'
    },
    comparetolerance: {
      description: '設定比較兩個圖形時使用的小數位公差'
    },
    ctab: {
      description: '存儲目前模型分頁或配置分頁的名稱'
    },
    copy: {
      description: '透過克隆將所選圖元複製到新位置',
      prompt: '選擇物件'
    },
    copybase: {
      description: '將選定物件與指定的基準點一起複製到剪貼簿',
      prompt: '選擇物件'
    },
    copyclip: {
      description: '將選定物件複製到剪貼簿',
      prompt: '選擇物件'
    },
    cursorsize: {
      description: '確定十字游標相對於螢幕大小的百分比'
    },
    cutclip: {
      description: '將選定物件複製到剪貼簿並從圖形中刪除',
      prompt: '選擇物件'
    },
    pasteblock: {
      description: '將剪貼簿中的物件作為圖塊貼上'
    },
    pasteclip: {
      description: '將剪貼簿中的物件貼上到目前圖形'
    },
    pasteorig: {
      description: '使用原圖形的座標貼上剪貼簿中的物件'
    },
    csvg: {
      description: '轉換目前圖面為SVG格式'
    },
    chtml: {
      description: '將目前圖面匯出為可離線開啟的 HTML 檔案'
    },
    '-chtml': {
      description: '透過命令列選項將目前圖面匯出為 HTML 檔案'
    },
    dimlinear: {
      description: '建立線性尺寸標註'
    },
    dimaligned: {
      description: '建立對齊線性尺寸標註'
    },
    dimradius: {
      description: '為圓和圓弧建立半徑尺寸標註'
    },
    dimdiameter: {
      description: '為圓和圓弧建立直徑尺寸標註'
    },
    dimangular: {
      description: '建立角度尺寸標註'
    },
    dimarc: {
      description: '建立弧長標註'
    },
    dimordinate: {
      description: '建立座標標註'
    },
    dimcontinue: {
      description: '建立連續標註'
    },
    dimbaseline: {
      description: '建立基線標註'
    },
    dimstyle: {
      description: '設定目前標註樣式的名稱'
    },
    dwgname: {
      description: '存儲目前圖形檔案的名稱（唯讀）'
    },
    find: {
      description: '開啟文字尋找面板'
    },
    layer: {
      description: '開啟或關閉圖層管理器停靠面板'
    },
    layouttab: {
      description: '控制模型分頁和配置分頁的顯示'
    },
    loginname: {
      description: '顯示目前使用者的登錄名（唯讀）'
    },
    dynmode: {
      description: '控制游標處的動態輸入設定'
    },
    dynprompt: {
      description: '控制動態輸入工具提示中提示的顯示'
    },
    ellipse: {
      description: '透過軸端點或中心點建立橢圓或橢圓弧'
    },
    erase: {
      description: '從圖面中刪除所選物件',
      prompt: '選擇物件'
    },
    explode: {
      description: '將複合物件分解為其部件物件',
      prompt: '選擇要分解的物件'
    },
    join: {
      description: '將直線、圓弧和聚合線的端點合併為單個物件',
      prompt: '選擇要合併的物件'
    },
    extend: {
      description: '延伸物件以與其他物件的邊相接'
    },
    trim: {
      description: '修剪物件以與其他物件的邊相接'
    },
    group: {
      description: '建立和管理稱為編組的物件集合'
    },
    groupdisplaymode: {
      description: '控制編組選擇開啟且選定編組成員時掣點的顯示方式'
    },
    block: {
      description: '從選定物件建立圖塊定義',
      prompt: '選擇物件'
    },
    '-block': {
      description: '從選定物件建立圖塊定義（命令列）',
      prompt: '選擇物件'
    },
    '-bsearch': {
      description: '尋找相同的幾何圖形並將其轉換為圖塊（命令列）',
      prompt: '選擇要搜尋的物件'
    },
    '-group': {
      description: '透過命令列選項建立和管理編組'
    },
    groupedit: {
      description: '向編組新增或從編組中刪除物件，或重命名編組'
    },
    ungroup: {
      description: '取消物件與編組的關聯'
    },
    extmax: {
      description: '存儲模型空間圖形範圍的右上角（唯讀）'
    },
    extmin: {
      description: '存儲模型空間圖形範圍的左下角（唯讀）'
    },
    entout: {
      description: '匯出所選物件的合併預覽圖',
      prompt: '選擇物件'
    },
    hideobjects: {
      description: '暫時隱藏所選物件的顯示',
      prompt: '選擇物件'
    },
    imageattach: {
      description: '將光柵圖像作為外部參考附著到目前圖形'
    },
    '-insert': {
      description: '將圖塊定義插入到目前圖形（命令列）'
    },
    xattach: {
      description: '將 DWG 或 DXF 圖形作為外部參考附著到目前圖形'
    },
    clip: {
      description: '按指定邊界剪裁所選圖像、圖塊或外部參考',
      prompt: '選擇物件'
    },
    imageclip: {
      description: '按指定邊界剪裁所選圖像的顯示',
      prompt: '選擇物件'
    },
    xclip: {
      description: '按指定邊界剪裁所選外部參考或圖塊參考的顯示',
      prompt: '選擇物件'
    },
    refedit: {
      description: '在目前圖形中直接編輯圖塊定義',
      prompt: '選擇參照'
    },
    '-refedit': {
      description: '在目前圖形中直接編輯圖塊定義（命令列）',
      prompt: '選擇參照'
    },
    refclose: {
      description: '儲存或放棄在位參照編輯期間所做的更改'
    },
    refclosesave: {
      description: '儲存在位參照編輯期間所做的更改'
    },
    refclosediscard: {
      description: '放棄在位參照編輯期間所做的更改'
    },
    refset: {
      description: '向在位參照編輯工作集新增物件或從中移除物件'
    },
    refsetadd: {
      description: '向在位參照編輯工作集新增物件'
    },
    refsetremove: {
      description: '從在位參照編輯工作集移除物件'
    },
    bedit: {
      description: '在圖塊編輯器中開啟圖塊定義'
    },
    '-bedit': {
      description: '在圖塊編輯器中開啟圖塊定義（命令列）'
    },
    bsave: {
      description: '在圖塊編輯器中儲存目前圖塊定義'
    },
    bsaveas: {
      description: '將目前圖塊定義另存為新的圖塊名'
    },
    bclose: {
      description: '關閉圖塊編輯器'
    },
    bclosesave: {
      description: '儲存更改並關閉圖塊編輯器'
    },
    bclosediscard: {
      description: '放棄更改並關閉圖塊編輯器'
    },
    gripcolor: {
      description: '設定所選物件上未選中掣點的顏色'
    },
    griphot: {
      description: '設定所選（熱）掣點的顏色'
    },
    gripobjlimit: {
      description: '當選擇集中的物件數超過指定值時不顯示掣點（0 表示無限制）'
    },
    grips: {
      description: '控制是否在所選物件上顯示掣點'
    },
    gripsize: {
      description: '設定掣點框的大小（像素）'
    },
    hatch: {
      description: '用填充線圖案填充封閉區域或所選物件'
    },
    pdfdim: {
      description: '將 PDF 中被打散的標註恢復為標註物件',
      prompt: '選擇包含標註的區域'
    },
    pdfhatch: {
      description: '將 PDF 中被打散成線段的圖案填充恢復為圖案填充物件',
      prompt: '選擇填充線區域及其周圍的邊界線'
    },
    pdftext: {
      description: '將 PDF 中被打散的文字筆畫轉換回文字物件',
      prompt: '選擇要轉換的文字筆畫'
    },
    pdfscale: {
      description: '根據已知距離校準匯入的 PDF 圖形比例',
      prompt: '選擇要縮放的物件'
    },
    pdfimport: {
      description: '透過“輸入 PDF”對話方塊從 PDF 檔案匯入矢量幾何'
    },
    '-pdfimport': {
      description: '使用命令列選項從 PDF 檔案匯入矢量幾何'
    },
    hpang: {
      description: '設定新建立填充線圖案的預設角度（弧度）'
    },
    hpassoc: {
      description: '控制新建立的填充線是否具有關聯性'
    },
    hpbackgroundcolor: {
      description: '設定新建立填充線圖案的預設背景顏色'
    },
    hpcolor: {
      description: '設定新建立填充線的預設顏色'
    },
    hpdouble: {
      description: '控制使用者定義的填充線圖案是否加倍'
    },
    hpislanddetection: {
      description: '控制新建立填充線邊界內孤島的處理方式'
    },
    hpislanddetectionmode: {
      description: '控制是否檢測新建立填充線內的孤島'
    },
    hporigin: {
      description: '設定預設填充線圖案原點'
    },
    hporiginmode: {
      description: '控制如何確定預設填充線原點'
    },
    hplayer: {
      description: '設定新建立填充線和填充線區域的預設圖層'
    },
    hpname: {
      description: '設定目前會話中新建立填充線的預設圖案名稱'
    },
    hpscale: {
      description: '設定新建立填充線圖案的預設比例系數'
    },
    hpseparate: {
      description: '控制為多個邊界建立單個還是獨立的填充線物件'
    },
    hpquickpreview: {
      description: '控制在指定填充線區域時是否顯示填充線預覽'
    },
    hpquickprevtimeout: {
      description: '設定產生填充線預覽的最長時間（秒），超時後取消預覽'
    },
    hptransparency: {
      description: '設定新建立填充線和填充線區域的預設透明度'
    },
    insunits: {
      description: '指定插入圖塊、圖像或外部參考時用於自動縮放的圖面單位'
    },
    jpgout: {
      description: '匯出為 JPEG 圖片'
    },
    laycur: {
      description: '將所選物件的圖層屬性更改為目前圖層',
      prompt: '選擇要更改到目前圖層的物件'
    },
    laydel: {
      description: '刪除圖層及該圖層上的所有物件'
    },
    layerclose: {
      description: '關閉圖層屬性管理器'
    },
    layerp: {
      description: '復原對圖層設定的最後一次更改或一組更改'
    },
    layfrz: {
      description: '凍結所選物件所在的圖層',
      prompt: '選擇要凍結其圖層的物件'
    },
    layiso: {
      description: '隔離所選物件所在的圖層',
      prompt: '選擇要隔離其圖層的物件'
    },
    laylck: {
      description: '鎖定所選物件所在的圖層',
      prompt: '選擇要鎖定其圖層的物件'
    },
    layoff: {
      description: '關閉所選物件所在的圖層',
      prompt: '選擇要關閉其圖層的物件'
    },
    layon: {
      description: '開啟圖面中的所有圖層'
    },
    laythw: {
      description: '解凍圖面中的所有凍結圖層'
    },
    layulk: {
      description: '解鎖所選物件所在的圖層',
      prompt: '選擇要解鎖其圖層的物件'
    },
    layuniso: {
      description: '恢復由 LAYISO 隱藏或鎖定的圖層'
    },
    line: {
      description: '在指定點之間繪製直線段'
    },
    log: {
      description: '在主控台輸出偵錯資訊'
    },
    ltscale: {
      description: '設定圖形的全局線型比例系數'
    },
    lunits: {
      description: '設定座標和距離的顯示格式'
    },
    luprec: {
      description: '設定線性單位的顯示精度（小數位數），與 LUNITS 配合使用'
    },
    lwdisplay: {
      description: '用於控制是否在圖面中顯示線寬效果'
    },
    clearmeasurements: {
      description: '清除目前配置上的所有測量標註'
    },
    measurementvis: {
      description: '顯示或隱藏目前配置上的測量標註'
    },
    measurementpanel: {
      description: '開啟測量面板'
    },
    measurementexport: {
      description: '將測量標註匯出為 sidecar JSON 檔案'
    },
    measurementimport: {
      description: '從 sidecar JSON 檔案匯入測量標註'
    },
    measurearea: {
      description: '計算所選物件或點定義區域的面積和周長'
    },
    measureangle: {
      description: '測量兩條線或三個點之間的夾角'
    },
    measurearc: {
      description: '測量圓弧段的弧長'
    },
    measuredistance: {
      description: '測量兩點之間的距離及座標增量'
    },
    measurecontinuous: {
      description: '連續拾取多個點測量各段距離，直到按 Enter 或取消'
    },
    measurepoint: {
      description: '測量拾取點的 X/Y 座標'
    },
    measurement: {
      description: '設定圖形使用英制或公制單位'
    },
    measurementcolor: {
      description: '設定測量標註覆蓋圖形使用的顏色'
    },
    mirrtext: {
      description: '控制 MIRROR 是否真正鏡射文字：0 保持可讀，1 鏡射文字'
    },
    mirror: {
      description: '建立選定物件的鏡射複本',
      prompt: '選擇物件'
    },
    modelbkcolor: {
      description: '設定模型空間繪圖區域的背景顏色'
    },
    northdirection: {
      description: '指定世界座標系 Y 軸與格線北向之間的角度'
    },
    leader: {
      description: '建立將注釋連接到特徵的引線'
    },
    mleader: {
      description: '建立多重引線物件'
    },
    mleaderedit: {
      description: '向多重引線新增或刪除引線'
    },
    mleadereditremove: {
      description: '從多重引線刪除引線'
    },
    mline: {
      description: '建立由多條平行線組成的複線物件'
    },
    stretch: {
      description: '拉伸與選擇視窗相交的物件',
      prompt: '用窗交選擇要拉伸的物件'
    },
    move: {
      description: '透過位移向量移動所選圖元',
      prompt: '選擇物件'
    },
    objectscale: {
      description: '為選定的注釋性物件新增或刪除支援的注釋比例',
      prompt: '選擇注釋性物件'
    },
    fillet: {
      description: '給物件的邊倒圓角'
    },
    filletpolyarc: {
      description: '控制 FILLET 的“聚合線”選項是否對圓弧段倒圓角'
    },
    filletrad: {
      description: '存儲目前二維物件的圓角半徑'
    },
    chamfer: {
      description: '給物件的邊倒角'
    },
    chamfera: {
      description: '設定第一個倒角距離（CHAMMODE 為 0 時）'
    },
    chamferb: {
      description: '設定第二個倒角距離（CHAMMODE 為 0 時）'
    },
    chamferc: {
      description: '設定倒角長度（CHAMMODE 為 1 時）'
    },
    chamferd: {
      description: '設定倒角角度（CHAMMODE 為 1 時）'
    },
    chammode: {
      description: '設定 CHAMFER 的輸入方式：0 = 兩個距離，1 = 長度和角度'
    },
    offset: {
      description: '按指定距離建立平行曲線、聚合線或圓'
    },
    mtext: {
      description: '建立多行文本'
    },
    txt2mtxt: {
      description: '將選定的單行文字和多行文字合併為一個多行文字',
      prompt: '選擇單行文字或多行文字'
    },
    open: {
      description: '開啟圖面'
    },
    openprof: {
      description: '控制是否在主控台記錄檔案開啟階段的耗時分析'
    },
    openperf: {
      description: '開啟“開啟效能”面板，顯示最近一次開啟圖面的關鍵耗時'
    },
    orthomode: {
      description: '將游標移動限制為水平或垂直方向'
    },
    osmode: {
      description: '使用位碼設定執行中的物件鎖點模式'
    },
    pan: {
      description: '平移視圖'
    },
    paperbkcolor: {
      description: '設定圖紙空間（配置）繪圖區域的背景顏色'
    },
    pdmode: {
      description: '控制點物件的顯示樣式'
    },
    pdsize: {
      description: '設定點物件的顯示大小'
    },
    pickbox: {
      description: '控制用於選擇物件的拾取框大小（像素）'
    },
    pickstyle: {
      description: '控制編組選擇和關聯填充線選擇'
    },
    pline: {
      description: '透過指定多個點建立聚合線'
    },
    pngout: {
      description: '匯出為 PNG 圖片'
    },
    point: {
      description: '連續建立點'
    },
    polaraddang: {
      description: '以分號分隔的列表存儲附加極座標追蹤角度'
    },
    polarang: {
      description: '設定極座標追蹤的極座標角增量'
    },
    polarmode: {
      description: '控制極座標追蹤和物件鎖點追蹤設定'
    },
    projmode: {
      description: '設定修剪或延伸的目前投影模式'
    },
    edgemode: {
      description: '控制修剪和延伸時修剪邊和邊界邊是否延伸到其自然幾何圖形'
    },
    trimedges: {
      description: '控制在 TRIM 和 EXTEND 的快速模式下填充線圖案線是否用作修剪邊'
    },
    trimextendmode: {
      description: '控制 TRIM 和 EXTEND 使用快速模式還是標準模式'
    },
    polygon: {
      description: '透過中心和半徑或指定一條邊建立正多邊形'
    },
    qnew: {
      description: '建立新圖面'
    },
    close: {
      description: '關閉目前圖面'
    },
    ray: {
      description: '建立從起點向單一方向無限延伸的射線'
    },
    rectang: {
      description: '透過指定兩個對角點建立矩形'
    },
    regen: {
      description: '重繪圖面'
    },
    revcloud: {
      description: '建立或修改修訂雲線'
    },
    ribbon: {
      description: '開啟功能區'
    },
    ribbonclose: {
      description: '關閉功能區'
    },
    ribbonstate: {
      description: '指示功能區選項板是開啟還是關閉（唯讀）'
    },
    rollovertips: {
      description: '控制游標懸停在物件上時是否顯示捲動工具提示'
    },
    markuptext: {
      description: '放置文字批注'
    },
    markupline: {
      description: '建立直線批注'
    },
    markuparrow: {
      description: '建立箭頭批注'
    },
    markupcloud: {
      description: '建立修訂雲線批注'
    },
    markuprect: {
      description: '建立矩形批注'
    },
    markupcircle: {
      description: '建立圓形批注'
    },
    markuphighlight: {
      description: '建立高亮矩形批注'
    },
    markupcallout: {
      description: '建立標註：先指定引線尖端，再放置文字框，最後輸入文字'
    },
    markupstamp: {
      description: '放置圖章或自訂符號'
    },
    markupvis: {
      description: '顯示或隱藏批注'
    },
    clearmarkups: {
      description: '清除目前配置上的所有批注'
    },
    markupexport: {
      description: '將批注匯出為 sidecar JSON 檔案'
    },
    markupimport: {
      description: '從 sidecar JSON 檔案匯入批注'
    },
    markuppanel: {
      description: '開啟批注面板'
    },
    rotate: {
      description: '繞基準點旋轉所選圖元',
      prompt: '選擇物件'
    },
    scale: {
      description: '按比例放大或縮小選定物件，縮放後物件的比例保持不變',
      prompt: '選擇物件'
    },
    select: {
      description: '選擇圖元'
    },
    selectioneffect: {
      description: '控制選定物件時使用的視覺效果'
    },
    selectioneffectcolor: {
      description: '設定發光選擇亮顯的顏色'
    },
    shortcutmenu: {
      description: '控制圖形區域中快捷選單的可用性'
    },
    shortcuttoolbar: {
      description: '顯示浮動快捷工具列'
    },
    shortcuttoolbarhide: {
      description: '隱藏浮動快捷工具列'
    },
    statusbar: {
      description: '控制應用程式狀態列的顯示'
    },
    sketch: {
      description: '建立一系列徒手線段'
    },
    spline: {
      description: '透過指定控制點建立平滑的雲形線'
    },
    textstyle: {
      description: '設定目前文字樣式的名稱'
    },
    tilemode: {
      description: '控制是啟用模型分頁還是圖紙空間配置'
    },
    trimmode: {
      description: '控制倒角和圓角時是否修剪選定的邊'
    },
    unitmode: {
      description: '當 LUNITS 為建築或分數格式時，控制座標的分數顯示格式'
    },
    switchbg: {
      description: '切換繪圖區域背景顏色，在白色和黑色背景之間切換'
    },
    grid: {
      description: '控制圖面格線顯示與間距設定'
    },
    readingmode: {
      description: '切換閱讀模式：白底黑線，便於閱讀複雜圖面'
    },
    unisolateobjects: {
      description: '重新顯示 HIDEOBJECTS 隱藏的所有物件'
    },
    undo: {
      description: '復原上一次數據庫編輯操作',
      nothingToUndo: '沒有可復原的操作。'
    },
    redo: {
      description: '重做上一次復原的操作',
      nothingToRedo: '沒有可重做的操作。'
    },
    xline: {
      description: '建立在兩個方向上無限延伸的建構線'
    },
    zoom: {
      description: '縮放以顯示所有物件'
    },
    view: {
      description: '開啟視圖管理器以建立、恢復和刪除命名視圖'
    },
    newview: {
      description: '根據目前顯示或視窗建立命名視圖'
    },
    viewrestore: {
      description: '按名稱恢復命名視圖'
    },
    ucsaxisang: {
      description:
        '存儲使用 UCS 命令的 X、Y 或 Z 選項繞軸旋轉 UCS 時的預設角度'
    },
    ucsbase: {
      description: '存儲定義正交 UCS 設定的原點和方向的 UCS 名稱'
    },
    ucsfollow: {
      description: '控制從一個 UCS 轉換到另一個 UCS 時是否產生平面視圖'
    },
    ucsname: {
      description: '存儲目前視埠的目前座標系名稱（唯讀）'
    },
    ucsorg: {
      description: '存儲目前視埠的目前 UCS 原點（唯讀）'
    },
    ucsselectmode: {
      description: '控制是否可以選擇 UCS 圖示以使用掣點進行操作'
    },
    ucsview: {
      description: '確定是否將目前 UCS 與命名視圖一起儲存'
    },
    ucsvp: {
      description:
        '確定活動視埠中的 UCS 是保持鎖定還是跟隨目前活動視埠的 UCS'
    },
    ucsxdir: {
      description: '存儲目前視埠的目前 UCS 的 X 方向（唯讀）'
    },
    ucsydir: {
      description: '存儲目前視埠的目前 UCS 的 Y 方向（唯讀）'
    },
    worlducs: {
      description: '指示目前 UCS 是否與 WCS 相同（唯讀）'
    },
    ucs: {
      description: '設定目前使用者座標系的原點和方向'
    },
    ucsman: {
      description: '管理命名 UCS 定義和 UCS 圖示設定'
    },
    ucsicon: {
      description: '控制 UCS 圖示的可見性、位置、外觀和可選擇性'
    },
    shademode: {
      description: '控制目前視埠中3D 網格的著色方式（二維/三維線框或體著色）'
    },
    vscurrent: {
      description: '設定目前視埠的視覺樣式（二維線框、線框或真實）'
    }
  },
  USER: {}
}

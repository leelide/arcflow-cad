export default {
  mainMenu: {
    new: '新增圖面',
    open: '開啟圖面',
    drawingUnits: '圖面單位',
    exportMenu: '匯出',
    export: '匯出為DXF',
    exportImage: '匯出圖片',
    exportPdf: '匯出為PDF',
    saveDxf: '儲存檔案 (DXF)',
    options: '選項',
    about: '關於',
    quit: '結束'
  },
  ribbon: {
    tab: {
      ai: 'AI',
      home: '常用',
      insert: '插入',
      view: '視圖',
      review: '審閱',
      measurement: '測量',
      hatchContext: '填充線',
      mtextEditorContext: '文字編輯器',
      refeditContext: '編輯參考',
      beditContext: '圖塊編輯器'
    },
    hatch: {
      group: {
        boundary: '邊界',
        pattern: '圖案',
        properties: '性質',
        origin: '原點',
        options: '選項',
        close: '關閉'
      },
      command: {
        pickPoints: '拾取點',
        select: '選擇',
        remove: '刪除',
        recreate: '重建',
        setOrigin: '設定\n原點',
        storeOrigin: '存儲為預設原點',
        close: '關閉'
      },
      field: {
        pattern: '圖案',
        scale: '比例',
        angle: '角度',
        style: '孤島偵測',
        associative: '關聯',
        fillType: '填充線類型',
        fillColor: '顏色',
        patternColor: '圖案顏色',
        gradient1Color: '漸層色1',
        backgroundColor: '背景顏色',
        gradient2Color: '漸層色2',
        opacity: '透明度',
        imageScale: '圖片比例'
      },
      style: {
        normal: '普通孤島偵測',
        outer: '外部孤島偵測',
        ignore: '忽略孤島偵測'
      },
      fillType: {
        solid: '圖元',
        pattern: '圖案',
        gradient: '漸層色'
      },
      associative: {
        on: '開',
        off: '關'
      },
      tooltip: {
        pickPoints: '拾取內部點來建立填充線區域。',
        select: '選擇閉合邊界物件進行填充線。不會自動檢測內部孤島。',
        remove: '從目前填充線邊界定義中刪除先前新增的邊界物件或填充線圖案。',
        recreate: '圍繞選定填充線建立聚合線，並可選擇將填充線與新邊界關聯。',
        pattern: '設定填充線圖案名稱。',
        scale: '設定填充線圖案比例。',
        angle: '設定填充線圖案角度（度）。',
        style: '控制填充線時的孤島偵測樣式。',
        styleNormal:
          '從外部邊界向內填充線，遇到內部孤島時關閉填充線，直到遇到孤島中的另一個孤島。',
        styleOuter:
          '從外部邊界向內填充線，但只填充到最外層孤島為止，忽略更內部的區域。',
        styleIgnore: '忽略所有內部物件，對整個外部邊界內的區域進行填充線。',
        setOrigin: '指定新的填充線圖案原點。',
        originBL: '將原點設為填充線範圍的左下角。',
        originBR: '將原點設為填充線範圍的右下角。',
        originTR: '將原點設為填充線範圍的右上角。',
        originTL: '將原點設為填充線範圍的左上角。',
        originCenter: '將原點設為填充線範圍的中心。',
        originCurrent: '使用目前填充線原點（HPORIGIN）。',
        storeOrigin: '將目前填充線原點存儲為預設 HPORIGIN。',
        associative: '切換關聯填充線模式。',
        fillType: '選擇填充線類型：圖元、圖案或漸層色。',
        fillColor: '選擇填充線顏色。',
        patternColor: '選擇圖案線條顏色。',
        gradient1Color: '選擇第一個漸變顏色。',
        backgroundColor: '為圖案填充選擇背景顏色。',
        gradient2Color: '選擇第二個漸變顏色。',
        opacity: '設定填充線透明度（0-90）。',
        imageScale: '設定填充線圖片比例。',
        close: '結束填充線建立並關閉該上下文標籤。'
      }
    },
    mtext: {
      group: {
        textStyle: '文字樣式',
        format: '格式',
        paragraph: '段落',
        insert: '插入',
        close: '關閉'
      },
      field: {
        textStyle: '文字樣式',
        font: '字型',
        color: '顏色',
        height: '高度',
        obliqueAngle: '傾斜角度',
        tracking: '追蹤',
        widthFactor: '寬度因子'
      },
      characterMap: {
        title: '字元對應表',
        font: '字型(F):',
        charsToCopy: '複製字元(A):',
        select: '選擇(S)',
        copy: '複製(C)',
        noGlyphs: '該字型沒有可顯示的字元。',
        copyFailed: '無法複製到剪貼簿。'
      },
      command: {
        bold: '粗體',
        underline: '底線',
        superscript: '上標',
        italic: '斜體',
        overline: '頂線',
        subscript: '下標',
        strikethrough: '刪除線',
        stack: '堆疊',
        toggleCase: '大小寫',
        attachment: '對正',
        list: '項目符號和編號',
        lineSpacing: '行距',
        paragraphAlignment: '段落對齊',
        symbol: '符號',
        close: '關閉'
      },
      tooltip: {
        textStyle: '選擇目前圖面中的文字樣式。',
        bold: '切換粗體格式。',
        underline: '切換底線格式。',
        superscript: '切換上標格式。',
        italic: '切換斜體格式。',
        overline: '切換頂線格式。',
        subscript: '切換下標格式。',
        strikethrough: '切換刪除線格式。',
        stack: '將選中的分數字元堆疊或還原。',
        toggleCase: '切換選中文字的大小寫。',
        font: '設定目前文字字型。',
        color: '設定目前文字顏色。',
        height: '設定目前文字高度，可輸入自訂值。',
        obliqueAngle: '設定選中字元的傾斜角度（度；負值為另一方向傾斜）。',
        tracking: '增大或減小選中字元之間的間距（1 為預設間距）。',
        widthFactor: '加寬或壓縮選中字元的水平寬度（1 為預設比例）。',
        attachment: '設定多行文字的附著點。',
        list: '插入或設定項目符號和編號。',
        lineSpacing: '設定行距。',
        paragraphAlignment: '設定段落水平對齊方式。',
        symbol: '插入常用工程符號。',
        close: '關閉文字編輯器並關閉該上下文標籤。'
      },
      attachment: {
        TL: '左上 TL',
        TC: '中上 TC',
        TR: '右上 TR',
        ML: '左中 ML',
        MC: '正中 MC',
        MR: '右中 MR',
        BL: '左下 BL',
        BC: '中下 BC',
        BR: '右下 BR'
      },
      list: {
        off: '關閉',
        number: '以數字標記',
        letter: '以字母標記',
        bullet: '以項目符號標記',
        start: '起點',
        continue: '連續',
        auto: '允許自動項目符號和編號',
        allowList: '允許項目符號和列表'
      },
      lineSpacing: {
        more: '更多...',
        clear: '清除行間距'
      },
      paragraphAlign: {
        default: '預設',
        left: '左對齊',
        center: '居中',
        right: '右對齊',
        justified: '對正',
        distributed: '分散對齊'
      },
      symbol: {
        degree: '度數  %%d',
        plusMinus: '正/負  %%p',
        diameter: '直徑  %%c',
        almostEqual: '幾乎相等  \\U+2248',
        angle: '角度  \\U+2220',
        boundary: '邊界線  \\U+E100',
        centerLine: '中心線  \\U+2104',
        delta: '差值  \\U+0394',
        electricalPhase: '電相角  \\U+0278',
        flowLine: '流線  \\U+E101',
        identical: '恒等於  \\U+2261',
        notEqual: '不相等  \\U+2260',
        ohm: '歐姆  \\U+2126',
        omega: '歐米加  \\U+03A9',
        propertyLine: '地界線  \\U+214A',
        subscriptTwo: '下標 2  \\U+2082',
        squared: '平方  \\U+00B2',
        cubed: '立方  \\U+00B3',
        nbsp: '不斷空格 Ctrl+Shift+Space',
        other: '其他...'
      }
    },
    refedit: {
      group: {
        editReference: '編輯參考'
      },
      command: {
        save: '儲存\n更改',
        discard: '放棄\n更改',
        addToWorkingSet: '新增到\n工作集',
        removeFromWorkingSet: '從工作集\n移除'
      },
      tooltip: {
        save: '儲存在位參照編輯期間所做的更改',
        discard: '放棄在位參照編輯期間所做的更改',
        addToWorkingSet: '向在位參照編輯工作集新增物件',
        removeFromWorkingSet: '從在位參照編輯工作集移除物件'
      }
    },
    bedit: {
      group: {
        openSave: '開啟/儲存',
        close: '關閉'
      },
      command: {
        editBlock: '編輯\n圖塊',
        saveBlock: '儲存\n圖塊',
        saveBlockAs: '另存\n圖塊為',
        closeBlockEditor: '關閉\n圖塊編輯器'
      },
      tooltip: {
        editBlock: '在圖塊編輯器中開啟圖塊定義（BEDIT）。',
        saveBlock: '在圖塊編輯器中儲存目前圖塊定義（BSAVE）。',
        saveBlockAs: '將目前圖塊定義的複本另存為新名稱（BSAVEAS）。',
        closeBlockEditor: '關閉圖塊編輯器（BCLOSE）。'
      }
    },
    group: {
      smartBlocks: '智慧圖塊',
      draw: '繪製',
      dimension: '標註',
      modify: '修改',
      clipboard: '剪貼簿',
      layer: '圖層',
      properties: '屬性',
      groups: '編組',
      utilities: '實用工具',
      annotation: '注釋',
      navigate: '導航',
      namedViews: '命名視圖',
      coordinates: '座標',
      interface: '介面',
      review: '審閱',
      measurement: '測量',
      style: '樣式',
      lengthUnits: '長度單位',
      angleUnits: '角度單位',
      reference: '參照',
      block: '圖塊'
    },
    insertBlock: {
      empty: '沒有可用的圖塊',
      currentDrawing: '目前圖形',
      previewMenu: '圖塊預覽畫廊'
    },
    property: {
      color: '顏色',
      lineType: '線型',
      lineWeight: '線寬'
    },
    layerTools: {
      select: '圖層',
      off: '關閉圖層',
      isolate: '隔離',
      freeze: '凍結圖層',
      lock: '鎖定圖層',
      current: '置為目前',
      allOn: '圖層全開',
      unisolate: '取消隔離',
      thaw: '解凍圖層',
      unlock: '解鎖圖層',
      restore: '圖層恢復'
    },
    arc: {
      threePoint: '三點',
      startCenterEnd: '起點、圓心、終點',
      startCenterAngle: '起點、圓心、角度',
      startCenterLength: '起點、圓心、長度',
      startEndAngle: '起點、終點、角度',
      startEndDirection: '起點、終點、方向',
      startEndRadius: '起點、終點、半徑',
      centerStartEnd: '圓心、起點、終點',
      centerStartAngle: '圓心、起點、角度',
      centerStartLength: '圓心、起點、長度'
    },
    array: {
      rectangular: '矩形陣列',
      polar: '環形陣列',
      path: '路徑陣列'
    },
    circle: {
      centerRadius: '圓心、半徑',
      centerDiameter: '圓心、直徑',
      twoPoint: '兩點',
      threePoint: '三點',
      tanTanRadius: '相切、相切、半徑',
      tanTanTan: '相切、相切、相切'
    },
    ellipse: {
      ellipse: '橢圓',
      arc: '橢圓弧'
    },
    tooltip: {
      searchConvert: '尋找所選物件的所有複本並將其轉換為圖塊（BSEARCH）。',
      detectConvert: '在整個圖形中尋找重複物件並將其轉換為圖塊（BDETECT）。',
      line: '繪製單段直線。',
      polyline: '以一個物件繪製由直線或圓弧組成的連續線段。',
      spline: '透過擬合點或控制點繪製平滑雲形線。',
      sketch: '建立一系列徒手線段。',
      revcloud: '建立修訂雲線以突出顯示圖面區域。',
      circle: '使用多種構造方式繪製圓。',
      arc: '使用多種構造方式繪製圓弧。',
      mline: '將多條平行線作為一個複線物件進行繪製。',
      ray: '從起點繪製沿單向無限延伸的構造射線。',
      xline: '繪製無限長的建構線。',
      ellipse: '繪製橢圓或橢圓弧。',
      rect: '繪製矩形或正多邊形。',
      point: '在圖面中放置點物件。',
      hatch: '用填充線圖案填充閉合區域。',
      text: '在圖面中建立多行文字標註。',
      dimension: '使用多種構造方式建立尺寸標註。',
      dimlinear: '建立水平、垂直或旋轉的線性尺寸標註。',
      dimaligned: '建立對齊線性尺寸標註。',
      dimradius: '為圓或圓弧建立半徑尺寸標註。',
      dimdiameter: '為圓或圓弧建立直徑尺寸標註。',
      dimangular: '建立角度尺寸標註。',
      dimarc: '建立弧長標註。',
      dimordinate: '建立座標標註。',
      dimcontinue: '從上一個標註建立連續標註。',
      dimbaseline: '從上一個標註建立基線標註。',
      dimstyle: '開啟標註樣式管理器。',
      textStyle: '開啟文字樣式管理器。',
      mleaderStyle: '開啟多重引線樣式管理器。',
      mleader: '建立多重引線注釋。',
      mleaderAdd: '向現有多重引線新增引線。',
      mleaderRemove: '從現有多重引線移除引線。',
      move: '將選中的物件移動到新位置。',
      mirror: '建立選定物件的鏡射複本。',
      array: '按圖案建立物件的複本。',
      arrayrect: '建立矩形陣列。',
      arraypolar: '建立環形陣列。',
      arraypath: '沿路徑建立陣列。',
      trim: '修剪物件以與其他物件的邊相接。',
      extend: '延伸物件以與其他物件的邊相接。',
      rotate: '圍繞基準點旋轉選中的物件。',
      scale: '放大或縮小選中的物件，縮放後物件的比例保持不變。',
      erase: '從圖面中刪除選中的物件。',
      pasteClip: '將剪貼簿中的物件貼上到目前圖形中（PASTECLIP）。',
      pasteOrig: '使用原圖形中的座標貼上剪貼簿中的物件（PASTEORIG）。',
      pasteBlock: '將剪貼簿中的物件作為圖塊貼上到目前圖形中（PASTEBLOCK）。',
      cutClip: '刪除選定物件並將其複製到剪貼簿（CUTCLIP）。',
      copyClip: '將選定物件複製到剪貼簿（COPYCLIP）。',
      copyBase: '使用指定的基準點將選定物件複製到剪貼簿（COPYBASE）。',
      explode: '將複合物件分解為其部件物件。',
      stretch: '拉伸與選擇視窗相交的物件。',
      join: '將直線、圓弧和聚合線的端點合併為單個物件。',
      fillet: '給物件的邊倒圓角。',
      chamfer: '給物件的邊倒角。',
      offset: '按指定距離建立物件的平行複本。',
      undo: '復原上一次編輯操作。',
      redo: '重做上一次復原的操作。',
      properties: '開啟目前所選物件的屬性面板。',
      group: '從選定物件建立編組（GROUP）。',
      ungroup: '分解編組定義（UNGROUP）。',
      groupEdit: '新增、刪除或重命名編組成員（GROUPEDIT）。',
      groupSelect: '開啟或關閉編組選擇（PICKSTYLE 編組位）。',
      classicGroup: '開啟物件編組對話方塊（CLASSICGROUP）。',
      quickSelect: '開啟快速選擇對話方塊，按條件篩選並選擇圖元。',
      find: '開啟尋找面板，在整個圖面或目前配置中搜尋文字。',
      countList: '開啟計數面板以查看並管理圖塊計數。',
      missingResources: '開啟缺失/外部資源面板以處理字型、圖片和外部參考。',
      drawingUnits: '開啟圖面單位對話方塊，設定座標格式、精度與插入縮放單位。',
      attachDwg: '將 DWG 或 DXF 圖面作為外部參考附著（XATTACH）。',
      attachImage: '將光柵圖像作為外部參考附著（IMAGEATTACH）。',
      editReference: '在目前圖形中直接編輯圖塊定義（REFEDIT）。',
      insert: '開啟圖塊工具選項板以瀏覽並插入圖塊定義（INSERT）。',
      createBlock: '從選定物件建立圖塊定義（BLOCK）。',
      editBlock: '在圖塊編輯器中開啟圖塊定義（BEDIT）。',
      editAttributes: '開啟增強屬性編輯器，編輯圖塊屬性值與顯示性質（ATTEDIT）。',
      defineAttribute: '建立用於圖塊的屬性定義（ATTDEF）。',
      pan: '在不改變縮放比例的情況下平移圖形顯示。',
      zoom: '縮放圖形顯示。',
      zoomExtents: '縮放到顯示所有物件的最大範圍。',
      zoomWindow: '縮放到由視窗指定的區域。',
      zoomPrevious: '縮放到上一個視圖。',
      zoomSaved: '縮放到已儲存的 VPORT / 配置視圖。',
      zoomSmart: '縮放到主要幾何聚類區域。',
      newView: '根據目前顯示或視窗建立命名視圖。',
      viewManager: '開啟視圖管理器以建立、恢復和刪除命名視圖。',
      ucsIcon: '控制 UCS 圖示的可見性、位置、外觀和可選擇性。',
      ucs: '設定目前使用者座標系的原點和方向。',
      namedUcs: '管理命名 UCS 定義和 UCS 圖示設定。',
      restoreView: '恢復圖形中儲存的命名視圖。',
      toolbar: '顯示或隱藏工具列。',
      commandLine: '顯示或隱藏命令列。',
      statusBar: '顯示或隱藏狀態列（STATUSBAR）。',
      layoutTabs: '顯示或隱藏模型和配置分頁（LAYOUTTAB）。',
      viewCubeCompass: '顯示或隱藏 ViewCube 指南針。',
      propertyColor: '設定新增物件或目前選中物件使用的顏色。',
      propertyLineType: '設定新增物件或目前選中物件使用的線型。',
      propertyLineWeight: '設定新增物件或目前選中物件使用的線寬。',
      layerAction: {
        off: '關閉目前選中的圖層，使該圖層上的物件隱藏，但不會凍結該圖層。',
        isolate: '僅顯示目前選中的圖層，並隱藏其他圖層，方便專注處理相關物件。',
        freeze: '凍結目前選中的圖層，使其物件隱藏，並在重產生時跳過該圖層。',
        lock: '鎖定目前選中的圖層，使其物件保持可見，但不能被編輯。',
        current:
          '將目前選中的圖層設為目前圖層，之後新增物件會預設放在該圖層上。',
        allOn: '開啟所有已關閉的圖層；已凍結的圖層會繼續保持凍結狀態。',
        unisolate:
          '恢復被圖層隔離隱藏或鎖定的圖層，同時保留隔離之後的其他圖層更改。',
        thaw: '解凍目前選中的圖層，使其物件重新顯示並重新參與重產生。',
        unlock: '解鎖目前選中的圖層，使其物件可以再次被選擇和編輯。',
        restore: '恢復此 Ribbon 中最近一次圖層操作之前的圖層狀態。'
      },
      circleOption: {
        centerRadius: '透過指定圓心和半徑建立圓。',
        centerDiameter: '透過指定圓心和直徑建立圓。',
        twoPoint: '透過兩個點定義直徑來建立圓。',
        threePoint: '建立經過三個點的圓。',
        tanTanRadius: '建立與兩個物件相切並指定半徑的圓。',
        tanTanTan: '建立與三個物件相切的圓。'
      },
      arcOption: {
        threePoint: '透過起點、中間點和終點建立圓弧。',
        startCenterEnd: '透過起點、圓心和終點建立圓弧。',
        startCenterAngle: '透過起點、圓心和夾角建立圓弧。',
        startCenterLength: '透過起點、圓心和弧長建立圓弧。',
        startEndAngle: '透過起點、終點和夾角建立圓弧。',
        startEndDirection: '透過起點、終點和起點切線方向建立圓弧。',
        startEndRadius: '透過起點、終點和指定半徑建立圓弧。',
        centerStartEnd: '透過圓心、起點和終點建立圓弧。',
        centerStartAngle: '透過圓心、起點和夾角建立圓弧。',
        centerStartLength: '透過圓心、起點和弧長建立圓弧。'
      },
      rectOption: {
        rectangle: '透過指定對角點或尺寸建立矩形。',
        polygon: '透過指定邊數和構造方式建立正多邊形。'
      },
      ellipseOption: {
        ellipse: '透過指定主軸和次軸建立完整橢圓。',
        arc: '透過指定橢圓軸和弧段範圍建立橢圓弧。'
      }
    },
    command: {
      searchConvert: '搜尋並\n轉換',
      detectConvert: '檢測並\n轉換',
      line: '直線',
      polyline: '聚合線',
      circle: '圓',
      arc: '圓弧',
      mline: '複線',
      ray: '射線',
      xline: '建構線',
      ellipse: '橢圓',
      spline: '雲形線',
      sketch: '草圖',
      revcloud: '修訂雲線',
      rect: '矩形',
      rectangle: '矩形',
      polygon: '多邊形',
      point: '點',
      divide: '定數等分',
      hatch: '填充線',
      text: '文字',
      gradient: '漸變',
      dimension: '標註',
      dimlinear: '線性',
      dimaligned: '對齊',
      dimradius: '半徑',
      dimdiameter: '直徑',
      dimangular: '角度',
      dimarc: '弧長',
      dimordinate: '座標',
      dimcontinue: '連續',
      dimbaseline: '基線',
      dimstyle: '標註樣式',
      textStyle: '文字樣式',
      mleaderStyle: '多重引線樣式',
      mleader: '引線',
      mleaderAdd: '新增引線',
      mleaderRemove: '移除引線',
      move: '移動',
      mirror: '鏡射',
      array: '陣列',
      trim: '修剪',
      extend: '延伸',
      rotate: '旋轉',
      scale: '縮放',
      erase: '刪除',
      pasteClip: '貼上',
      pasteOrig: '貼上到原座標',
      pasteBlock: '貼上為圖塊',
      cutClip: '剪下',
      copyClip: '複製',
      copyBase: '帶基準點複製',
      explode: '分解',
      stretch: '拉伸',
      join: '合併',
      fillet: '圓角',
      chamfer: '倒角',
      offset: '偏移',
      undo: '復原',
      redo: '重做',
      properties: '屬性',
      group: '編組',
      ungroup: '取消編組',
      groupEdit: '編組編輯',
      groupSelect: '編組選擇開/關',
      classicGroup: '編組管理器',
      quickSelect: '快速選擇',
      find: '尋找',
      countList: '計數',
      drawingUnits: '圖面單位',
      attachDwg: '附著\nDWG',
      attachImage: '附著\n圖像',
      editReference: '編輯\n參照',
      insert: '插入',
      createBlock: '建立圖塊',
      editBlock: '編輯\n圖塊',
      editAttributes: '編輯屬性',
      defineAttribute: '定義屬性',
      pan: '平移',
      zoom: '縮放',
      zoomExtents: '範圍',
      zoomWindow: '視窗',
      zoomPrevious: '上一個',
      zoomSaved: '已儲存',
      zoomSmart: '智慧',
      newView: '新增\n視圖',
      viewManager: '視圖\n管理器',
      ucsIcon: 'UCS\n圖示',
      ucs: 'UCS',
      namedUcs: '命名\nUCS',
      restoreView: '恢復\n視圖',
      toolbar: '工具列',
      commandLine: '命令列',
      statusBar: '狀態列',
      layoutTabs: '配置分頁',
      viewCubeCompass: '指南針'
    }
  },
  bsearch: {
    found: '找到 {count} 個實例，已包含 {included} 個',
    previous: '上一個實例',
    next: '下一個實例',
    convert: '轉換為圖塊…',
    cancel: '取消',
    rotation: '旋轉',
    mirror: '鏡射',
    scale: '縮放',
    sameLayer: '相同圖層',
    existingBlocks: '現有圖塊',
    textVariations: '文字變化',
    pickPrompt: '按一下實例以包含或排除，或',
    source: '已選擇物件：{count} 個',
    options: '搜尋選項',
    none: '未找到其他實例。請更改搜尋選項，或僅轉換所選物件。',
    includeAll: '全部包含',
    include: '包含此實例',
    instance: '實例 {index}',
    blockReference: '圖塊參考',
    rotatedBy: '旋轉 {angle}°',
    mirrored: '已鏡射',
    scaledBy: '比例 {scale}',
    hint: '按一下列表行可縮放到該實例；在圖形中按一下實例可包含或排除它。'
  },
  bdetect: {
    detecting: '正在搜尋圖形中的重複物件…',
    foundSoFar: '已找到 {count} 組',
    stop: '停止',
    ready: '調整選項，然後按一下“檢測”。',
    detect: '檢測',
    detectAgain: '重新檢測',
    options: '檢測選項',
    explain: '“{option}”的說明',
    rotation: '旋轉',
    mirror: '鏡射',
    scale: '縮放',
    sameLayer: '同一圖層',
    textVariations: '文字變化',
    minInstances: '最少實例數',
    minSavings: '最少節省數',
    maxEntities: '最大物件數',
    help: {
      rotation:
        '任意角度旋轉後的複本仍算同一個物件。關閉後，只把朝向相同的複本歸為一組。',
      mirror:
        '鏡射後的複本仍算同一個物件，例如朝另一側開啟的門。關閉後，翻轉過的複本不會被歸入同一組。',
      scale:
        '等比放大或縮小的複本仍算同一個物件。關閉後，只把尺寸相同的複本歸為一組。被拉長或壓扁的形狀不會被認作相同。',
      sameLayer:
        '複本中的每個圖形必須與對應圖形位於同一圖層。從 PDF 匯入的圖常常按顏色分層，同一個符號會散在多個圖層上，這時請關閉此項。',
      textVariations:
        '複本中的單行文字可以不同，例如房間號。轉換時，這些不同的文字會變成圖塊的屬性。關閉後，文字必須完全相同才會被歸為一組。多行文字始終必須逐字相同，也不會變成屬性。',
      minInstances:
        '只有找到至少這么多個複本（含原來的那一個）時，才會列出這一組。最小值為 2。調高後，成對出現的物件會被忽略，只保留重複更多次的物件。',
      minSavings:
        '只有轉換為圖塊後至少能少掉這么多個物件時，才會保留這一組。節省數等於複本個數乘以（每個複本的物件數減 1）：一份留作圖塊，其餘每一份都換成一個圖塊參考。例如 5 個由 3 個物件組成的複本，可節省 10 個物件。調高可隱藏收益很小的組，設為 0 則列出所有重複。',
      maxEntities:
        '一個複本最多可以包含的物件數。檢測長大到這個數量就停止，因此零件更多的符號僅會納入一部分。調低可跳過又大又複雜的重複；要找的符號零件更多時再調高。預設值為 64。'
    },
    groups: '{count} 組重複物件',
    none: '未找到重複物件。',
    selectAll: '全選',
    instances: '{count} 個實例 × {objects} 個物件',
    layers: '圖層：{layers}',
    attributes: '屬性',
    attributesHint: '各實例中不同的文字將轉換為屬性',
    blockName: '圖塊名',
    review: '查看並轉換此組…',
    convertSelected: '轉換所選 ({count})',
    close: '關閉',
    pickPrompt: '按一下物件以顯示其所在組，或',
    summary: '已將 {groups} 組轉換為 {count} 個圖塊參考',
    nameDuplicate: '圖塊名“{name}”已被另一個選定組使用'
  },
  verticalToolbar: {
    measure: {
      text: '測量',
      description: '測量工具'
    },
    measureDistance: {
      text: '距離',
      description: '測量兩點之間的距離'
    },
    measureContinuous: {
      text: '連續測',
      description: '連續拾取多個點測量各段距離，直到按 Enter 或取消'
    },
    measureAngle: {
      text: '角度',
      description: '測量共享一個頂點的兩條線之間的角度'
    },
    measureArea: {
      text: '面積',
      description: '測量多邊形的面積'
    },
    measureArc: {
      text: '弧長',
      description: '測量由三點定義的弧長'
    },
    measurePoint: {
      text: '座標',
      description: '測量拾取點的 X/Y 座標'
    },
    measurementPanel: {
      text: '測量面板',
      description: '開啟測量面板'
    },
    clearMeasurements: {
      text: '清除',
      description: '清除目前配置上的所有測量標註'
    },
    measurementImport: {
      text: '匯入',
      description: '從 sidecar JSON 檔案匯入測量標註'
    },
    measurementExport: {
      text: '匯出',
      description: '將測量標註匯出為 sidecar JSON 檔案'
    },
    annotation: {
      text: '批注',
      description: '審閱工具'
    },
    layer: {
      text: '圖層',
      description: '管理圖層'
    },
    pan: {
      text: '移動',
      description: '平移視圖'
    },
    markupPanel: {
      text: '批注面板',
      description: '開啟批注面板'
    },
    markupText: {
      text: '文字',
      description: '放置文字批注'
    },
    markupCloud: {
      text: '雲線',
      description: '建立雲線批注'
    },
    markupRect: {
      text: '矩形',
      description: '建立矩形批注'
    },
    markupCircle: {
      text: '圓',
      description: '建立圓形批注'
    },
    markupArrow: {
      text: '箭頭',
      description: '建立箭頭批注'
    },
    markupLine: {
      text: '直線',
      description: '建立直線批注'
    },
    markupCallout: {
      text: '標註',
      description: '建立引線標註'
    },
    markupStamp: {
      text: '圖章',
      description: '放置圖章'
    },
    markupImport: {
      text: '匯入',
      description: '從 sidecar JSON 檔案匯入批注'
    },
    markupExport: {
      text: '匯出',
      description: '將批注匯出為 sidecar JSON 檔案'
    },
    markupColor: {
      text: '顏色',
      description: '設定新增批注的顏色'
    },
    markupFontSize: {
      text: '字高',
      description: '開啟字高設定（適應螢幕或世界座標高度）',
      fit: '適應',
      wcs: 'WCS'
    },
    measurementColor: {
      text: '顏色',
      description: '有選中測量標註時修改其顏色；未選中時用於後續新增的測量標註'
    },
    measurementFontSize: {
      text: '字高',
      description: '有選中測量標註時修改其字高；未選中時用於後續新增的測量標註',
      fit: '適應',
      wcs: 'WCS'
    },
    showMarkup: {
      text: '顯示批注',
      description: '顯示批注'
    },
    hideMarkup: {
      text: '隱藏批注',
      description: '隱藏批注'
    },
    showMeasurements: {
      text: '顯示測量',
      description: '顯示測量標註'
    },
    hideMeasurements: {
      text: '隱藏測量',
      description: '隱藏測量標註'
    },
    clearMarkups: {
      text: '清除',
      description: '清除目前配置上的所有批注'
    },
    select: {
      text: '選擇',
      description: '選擇圖元'
    },
    switchBg: {
      text: '切換背景色',
      description: '在白色與黑色之間切換繪圖背景色',
      disabledInReadingMode: '閱讀模式下不可用（白底固定）'
    },
    readingMode: {
      text: '閱讀模式',
      description: '切換閱讀模式（白底黑線，便於審閱）'
    },
    zoom: {
      text: '縮放',
      description: '縮放工具：儲存的視圖、範圍、智慧範圍、視窗'
    },
    zoomSaved: {
      text: '儲存的視圖',
      description:
        '恢復 AutoCAD 儲存的視圖（VPORT / 配置界限），或開啟時的初始視埠'
    },
    zoomToExtent: {
      text: '範圍',
      description: '縮放以顯示所有物件'
    },
    zoomSmartExtents: {
      text: '智慧',
      description: '縮放到主要幾何簇，忽略遠處異常圖元'
    },
    zoomToBox: {
      text: '視窗',
      description: '縮放以顯示矩形視窗內的物件'
    }
  },
  statusBar: {
    navigationQuality: {
      title: '平移和三維動態觀察品質',
      rightClick: '右鍵按一下可設定平移和三維動態觀察品質',
      selected: '{level}（已選）',
      performance: '效能優先',
      balanced: '均衡',
      quality: '品質優先',
      performanceHint: '導航時隱藏小於 6 像素的物件',
      balancedHint: '導航時隱藏小於 3 像素的物件',
      qualityHint: '導航時保留所有細節'
    },
    orbitMode: {
      on: '結束三維環繞模式',
      off: '進入三維環繞模式'
    },
    setting: {
      tooltip: '顯示設定',
      commandLine: '命令列',
      coordinate: '座標',
      entityInfo: '圖元資訊',
      languageSelector: '語言選單',
      ribbon: '功能區',
      toolbar: '工具列',
      stats: '效能面板',
      tabletMode: '平板模式',
      tabletModeTooltip: '切換桌面與平板雙模操作介面（快捷圓盤、手勢與精簡工具列）',
      options: '選項…'
    },
    cannoscale: {
      tooltip: '注釋比例 (CANNOSCALE)',
      manageCustom: '自訂比例清單...',
      dialogTitle: '注釋比例清單',
      scaleName: '比例名稱 (如 1:25)',
      paperUnits: '圖紙單位',
      drawingUnits: '圖面單位',
      addScale: '新增比例',
      deleteScale: '刪除',
      invalidScale: '請輸入有效比例名稱與大於 0 的比例單位',
      addedScale: '已新增並套用注釋比例「{name}」'
    },
    annoallvisible: {
      on: '隱藏不支援目前比例的注釋性物件',
      off: '顯示全部注釋性物件 (ANNOALLVISIBLE)'
    },
    osnap: {
      tooltip: '物件鎖點',
      endpoint: '端點',
      midpoint: '中點',
      center: '圓心',
      node: '節點',
      quadrant: '象限點',
      intersection: '交點',
      insertion: '插入',
      nearest: '最近點'
    },
    pointStyle: {
      tooltip: '修改點樣式'
    },
    fullScreen: {
      on: '切換到全螢幕模式',
      off: '結束全螢幕模式'
    },
    dynamicInput: {
      on: '開啟動態輸入',
      off: '關閉動態輸入'
    },
    lineWidth: {
      on: '隱藏線寬',
      off: '顯示線寬'
    },
    orthoMode: {
      on: '關閉正交模式',
      off: '開啟正交模式'
    },
    polarTracking: {
      on: '關閉極座標追蹤',
      off: '開啟極座標追蹤'
    },
    grid: {
      on: '關閉圖面格線 (F7)',
      off: '開啟圖面格線 (F7)',
      spacingItem: '間距：{value}',
      styleLines: '線條',
      styleDots: '圓點',
      showInPaper: '在圖紙空間顯示',
      settings: '格線設定…'
    },
    bgColor: {
      tooltip: '畫布背景顏色',
      modelSpace: '模型空間',
      paperSpace: '圖紙空間',
      custom: '自訂顏色',
      reset: '恢復預設',
      moreOptions: '顯示與格線選項…'
    },
    theme: {
      dark: '切換到暗黑主題',
      light: '切換到明亮主題'
    },
    warning: {
      font: '沒有找到如下字型：'
    },
    notification: {
      tooltip: '顯示通知'
    },
    export: {
      tooltip: '匯出圖片為 PNG'
    },
    moreLayouts: '更多配置'
  },
  toolPalette: {
    entityProperties: {
      tab: '屬性',
      title: '圖元屬性',
      propertyPanel: {
        noEntitySelected: '未選擇任何圖元！',
        multipleEntitySelected: '{count}個圖元',
        propValCopied: '屬性值已複製',
        failedToCopyPropVal: '複製屬性值失敗！'
      },
      blockActions: {
        editAttributes: '編輯屬性',
        editReference: '現地編輯參考',
        editBlock: '編輯圖塊',
        explode: '分解'
      }
    },
    layerManager: {
      tab: '圖層',
      title: '圖層管理器',
      currentLayerLabel: '目前圖層: {name}',
      searchPlaceholder: '搜尋圖層',
      filters: '篩選器',
      collapseFilters: '收起篩選器',
      expandFilters: '展開篩選器',
      filterAll: '全部',
      filterAllUsed: '所有使用的圖層',
      toolbar: {
        showFilters: '圖層篩選器',
        newFilter: '新增篩選器',
        newFilterGroup: '新增篩選器組',
        newLayer: '新增圖層',
        deleteLayer: '刪除圖層',
        setCurrent: '置為目前',
        assignSelected: '移至此層',
        turnAllOn: '全部開啟',
        thawAll: '全部解凍',
        presets: '預設圖層',
        loadAllPresets: '載入全部室內預設圖層 (9 層 + 常用線型)',
        loadPresetLinetypes: '載入常用線型 (CENTER / DASHED / HIDDEN...)'
      },
      prompts: {
        newFilterTitle: '新增篩選器',
        newFilterName: '請輸入篩選器名稱',
        newFilterGroupTitle: '新增篩選器組',
        newFilterGroupName: '請輸入篩選器組名稱',
        newLayerTitle: '新增圖層',
        newLayerName: '請輸入圖層名稱',
        confirm: '確定',
        cancel: '取消'
      },
      messages: {
        filterCreated: '已建立篩選器 "{name}"',
        filterExists: '篩選器 "{name}" 已存在',
        filterCreateFailed: '建立篩選器失敗',
        layerCreated: '已建立圖層 "{name}"',
        layerExists: '圖層 "{name}" 已存在',
        layerCreateFailed: '建立圖層失敗',
        layerDeleted: '已刪除圖層 "{name}"',
        layerDeleteFailed: '刪除圖層 "{name}" 失敗',
        cannotDeleteLayer0: '無法刪除圖層 "0"',
        cannotDeleteCurrent: '無法刪除目前圖層',
        selectLayerFirst: '請先選擇一個圖層',
        setCurrentSuccess: '目前圖層已設為 "{name}"',
        setCurrentFailed: '設定目前圖層失敗',
        assignedLayer: '已將 {count} 個物件移至圖層「{name}」',
        presetsCreated: '已建立 {count} 個室內預設圖層',
        presetsAlreadyExist: '所有選擇的預設圖層皆已存在',
        linetypesLoaded: '已載入 {count} 種常用線型',
        linetypesAlreadyExist: '所有常用線型皆已載入'
      },
      layerList: {
        name: '名稱',
        on: '開',
        freeze: '凍結',
        lock: '鎖定',
        plot: '列印',
        color: '顏色',
        linetype: '線型',
        lineweight: '線寬',
        transparency: '透明度',
        description: '說明',
        currentLayer: '目前圖層',
        newLayerPlaceholder: '圖層名稱',
        zoomToLayer: '已縮放到所點擊的圖層"{layer}"',
        lineWeightDefault: '預設'
      }
    },
    find: {
      tab: '尋找',
      title: '尋找',
      placeholder: '尋找文字',
      input: '搜尋文字',
      find: '尋找',
      matchCase: '區分大小寫',
      currentLayoutOnly: '僅目前配置',
      hint: '按Enter 鍵在整個圖面（所有配置）中搜尋文字、多行文字、屬性，以及圖塊、標註、引線和表格中的文字。',
      hintLayout:
        '按Enter 鍵在目前配置中搜尋文字、多行文字、屬性，以及圖塊、標註、引線和表格中的文字。',
      noResults: '未找到文字',
      count: '找到 {count} 項',
      countLayouts: '在 {layouts} 個配置中找到 {count} 項',
      countTruncated: '僅顯示前 {count} 項結果，請縮小搜尋範圍',
      noDocument: '請先開啟圖面再搜尋',
      layoutUnavailable: '無法開啟配置“{layout}”',
      unnamedLayout: '（未命名配置）',
      kind: {
        text: '文字',
        mtext: '多行文字',
        attribute: '屬性',
        block: '圖塊文字',
        dimension: '標註',
        leader: '引線',
        table: '表格'
      }
    },
    bdetect: {
      tab: '檢測',
      title: '檢測並轉換'
    },
    bsearch: {
      tab: '搜尋',
      title: '搜尋並轉換'
    },
    countList: {
      tab: '計數',
      title: '計數',
      searchPlaceholder: '搜尋圖塊名稱',
      countInArea: '指定區域計數',
      areaSet: '計數區域已更新',
      areaCleared: '正在對整個模型空間計數',
      blockName: '圖塊',
      count: '數量',
      empty: '未找到可見圖塊',
      prompt: {
        firstCorner: '指定計數區域的第一個角點或 [Entire(整個)]: ',
        secondCorner: '指定對角點: '
      }
    },
    designReview: {
      tab: '批注',
      title: '批注',
      searchPlaceholder: '搜尋批注',
      empty: '暫無批注',
      type: '類型',
      status: '狀態',
      author: '作者',
      summary: '摘要',
      details: '詳情',
      closeDetails: '關閉詳情',
      label: '標籤',
      comment: '評論',
      zoomTo: '縮放到',
      delete: '刪除',
      clear: '全部清除',
      statusValues: {
        open: '開啟',
        question: '疑問',
        answered: '已答復',
        closed: '已關閉'
      }
    },
    measurements: {
      tab: '測量',
      title: '測量',
      empty: '暫無測量',
      type: '類型',
      value: '數值',
      filterAll: '全部',
      delete: '刪除',
      clear: '全部清除',
      typeValues: {
        distance: '距離',
        angle: '角度',
        area: '面積',
        arc: '弧長',
        point: '座標'
      }
    },
    missingResources: {
      tab: '資源',
      title: '缺失 / 外部資源',
      fontTab: '字型',
      imageTab: '圖片',
      xrefTab: '外部參考',
      attach: '附著',
      attachDwg: '附著 DWG/DXF ...',
      attachImage: '附著圖像 ...',
      attachImageFailed: '附著圖像 "{name}" 失敗',
      fileReferences: '檔案參照',
      details: '詳細資訊',
      foundAt: '找到位置',
      selectReference: '選擇參照以查看詳細資訊',
      expandDetails: '展開詳細資訊',
      collapseDetails: '收起詳細資訊',
      apply: '應用',
      applyDone: '已應用替換',
      emptyFonts: '沒有缺失字型',
      emptyImages: '沒有缺失圖片',
      matchFontType: '匹配字型類型（SHX / 網格）',
      defaultFallbackFont: '預設替代字體',
      defaultFallbackHint: '未指定時自動使用「{font}」替代缺失字型',
      applyDefaultFallback: '全部用預設字體替代',
      missedFont: '缺失字型',
      replacedFont: '替換字型',
      selectFont: '選擇替換字型',
      selectLocalFont: '選擇本機字型檔案',
      file: '檔案',
      replace: '替換',
      name: '名稱',
      path: '儲存路徑',
      type: '類型',
      typeAttach: '附著',
      typeOverlay: '覆蓋',
      typeImage: '圖像',
      status: '狀態',
      statusMissing: '缺失',
      statusLoaded: '已載入',
      actions: '操作',
      visible: '可見',
      browse: '瀏覽…',
      fromUrl: 'URL…',
      unload: '卸載',
      load: '載入',
      empty: '目前圖面沒有外部參考或圖像',
      urlPrompt: '輸入 DWG 或 DXF 檔案的 URL',
      urlRequired: '請輸入 URL',
      loadFailed: '載入參照 "{name}" 失敗'
    },
    memoryProfile: {
      tab: '記憶體',
      title: '記憶體分析',
      refresh: '重新整理',
      collecting: '正在分析記憶體 ...',
      showPie: '顯示彙總圖表',
      hidePie: '隱藏彙總圖表',
      collectedAt: '擷取時間 {time}',
      heapUsed: 'JS 堆 {used} / {total}',
      estimateNote: '幾何體大小來自緩衝區 byteLength，其餘類別為估算值。',
      estimated: '估',
      pieTotal: '已統計',
      pieAriaLabel: '按類別劃分的記憶體占用',
      empty: '暫無數據',
      missedFonts: '缺失字型',
      fontMemory: '字型 / 文字渲染記憶體',
      fontMemorySummary: '記憶體 {live}（主執行緒 {main} · Worker {workers}）',
      fontStorage: 'IndexedDB 存儲（不計入記憶體）',
      fontStorageSummary: '{count} 個快取字型 · {size}',
      materialPoint: '點',
      materialLine: '線',
      materialFill: '填充線',
      materialTotal: '合計',
      dataModelCounts: '{entities} 個圖元 · {objects} 個物件 · {total}',
      dataModelCategories: '按類別',
      dataModelEntityTypes: '按圖元類型',
      categories: {
        heap: 'JS 堆',
        geometry: '幾何體',
        mapping: '映射元數據',
        spatial: '空間索引',
        dataModel: '數據模型',
        materials: '材質快取',
        fonts: '字型'
      },
      tabs: {
        geometry: '幾何體',
        spatial: '空間索引',
        dataModel: '數據模型',
        materials: '材質',
        fonts: '字型'
      },
      columns: {
        layout: '配置',
        layer: '圖層',
        geometry: '幾何體',
        mapping: '映射',
        entities: '圖元',
        rootItems: '根項',
        childItems: '子項',
        estimated: '估計大小',
        type: '類型',
        count: '數量',
        category: '類別',
        font: '字型'
      }
    },
    openFileProfile: {
      tab: '開啟效能',
      title: '開啟效能',
      refresh: '重新整理',
      copy: '複製',
      copied: '效能數據已複製',
      copyFailed: '複製效能數據失敗',
      collectedAt: '擷取時間 {time}',
      hint: '每次開啟圖面後自動擷取。設定 OPENPROF=1 可同時輸出到主控台。',
      noData: '暫無開啟效能數據。請先開啟圖面，再執行 OPENPERF。',
      empty: '暫無數據',
      timing: '牆鐘耗時',
      progressive: '漸進開啟',
      progressiveMode: '模式',
      progressiveOn: '開啟',
      progressiveOff: '關閉',
      midOpenPaints: '開啟中繪製次數',
      yields: '讓出次數',
      cache: 'INSERT 渲染快取（頂層）',
      slowBlocks: '最慢圖塊範本 miss',
      total: '開啟總計',
      read: 'db.read',
      parse: 'PARSE',
      entity: 'ENTITY 刷入',
      convert: '場景轉換',
      cacheHits: '快取命中',
      cacheMisses: '快取未命中',
      cacheBuild: 'Miss 構建',
      cacheCompact: 'Miss 壓縮',
      cacheHitPath: '命中路徑',
      columns: {
        stage: '階段',
        duration: '耗時',
        share: '占比',
        metric: '指標',
        value: '值',
        block: '圖塊',
        build: '構建',
        compact: '壓縮'
      }
    },
    blocks: {
      tab: '圖塊',
      title: '圖塊',
      tabCurrentDrawing: '目前圖形',
      tabRecent: '最近使用',
      tabFavorites: '收藏夾',
      tabLibraries: '庫',
      sectionCurrentDrawing: '目前圖形中的圖塊',
      sectionRecent: '最近使用的圖塊',
      sectionFavorites: '收藏的圖塊',
      sectionLibraries: '圖塊庫',
      filterPlaceholder: '篩選器...',
      empty: '沒有可用的圖塊',
      emptyRecent: '沒有最近插入的圖塊',
      emptyFavorites: '沒有收藏的圖塊',
      emptyLibraries: '尚未配置圖塊庫',
      toggleFavorite: '切換收藏',
      options: '選項',
      insertionPoint: '插入點',
      scale: '比例',
      rotation: '旋轉',
      angle: '角度',
      autoPlacement: '自動放置',
      repeatPlacement: '重複放置',
      explode: '分解'
    }
  },
  colorDropdown: {
    custom: '自訂'
  },
  lineTypeSelect: {
    placeholder: '線型'
  },
  colorIndexPicker: {
    color: '顏色：',
    colorIndex: '顏色索引：',
    inputPlaceholder: '0-256, BYLAYER, BYBLOCK',
    rgb: 'RGB: '
  },
  entityInfo: {
    color: '顏色',
    layer: '圖層',
    lineType: '線型'
  },
  ribbonProperty: {
    color: '顏色',
    lineType: '線型',
    lineWeight: '線寬',
    layer: '圖層'
  },
  layerSelect: {
    searchPlaceholder: '請輸入圖層名字進行搜尋',
    noLayerAvailable: '無可用圖層',
    noMatchedLayer: '未找到匹配圖層',
    tooltip: {
      layer: '圖層',
      visibility: '可見性',
      freeze: '凍結',
      lock: '鎖定',
      lineType: '線型',
      color: '顏色',
      visible: '顯示',
      hidden: '隱藏',
      frozen: '已凍結',
      thawed: '未凍結',
      locked: '已鎖定',
      unlocked: '未鎖定'
    }
  },
  message: {
    loadingFonts: '正在載入字型...',
    loadingText: '正在載入文字...',
    loadingDwgConverter: '正在載入DWG轉換器...',
    fontsNotFound: '在字型庫中找不到字型：{fonts}。',
    fontsNotLoaded: '無法載入字型：{fonts}。',
    fontMissedInDrawing:
      '字型 "{font}" 被 {count} 個文字物件使用，但不可用，已使用 "{replacementFont}" 顯示。',
    fontMissedReplacement: '"{font}"（已用 "{replacement}" 顯示）',
    fontCached: '字型 "{font}" 已成功快取。',
    fontCacheFailed: '快取字型 "{fileName}" 失敗。',
    failedToGetAvaiableFonts: '無法從"{url}"取得可用的字型資訊！',
    failedToOpenFile: '無法開啟檔案"{fileName}"！',
    failedToOpenFileToast: '無法開啟"{fileName}"。詳情請查看通知中心。',
    failedToOpenFileWorkerOom:
      '無法開啟"{fileName}"。使用 LibreDWG 解析器時記憶體不足，導致開啟失敗。可點擊{dwgParserLink}購買商用 DWG Parser，以支援更大圖面並避免此問題。',
    failedToOpenFileWorkerOomLink: '此頁面',
    failedToOpenFileWorkerTimeout: '無法開啟"{fileName}"。解析圖面時操作超時。',
    failedToOpenFileFontLoadFailed:
      '無法開啟"{fileName}"。無法載入圖面所需的字型。',
    failedToOpenFileLicenseExpired:
      '無法開啟"{fileName}"。DWG 轉換器許可證已過期。',
    failedToOpenFileLicenseInvalid:
      '無法開啟"{fileName}"。DWG 轉換器許可證缺失或無效。',
    fetchingDrawingFile: '正在載入圖面檔案...',
    unknownEntities:
      '這張圖面中包含了{count}個未知或不支援的圖元，這些圖元將無法顯示！',
    tianzhengEntities:
      '檢測到天正（或同類第三方）自訂圖元（約 {count} 個）。目前環境無法完整解析這些圖元，部分內容可能無法顯示。',
    emptyProxyEntities:
      '這張圖面中包含了{count}個缺少代理圖形的自訂圖元，這些圖元將無法顯示！'
  },
  notification: {
    center: {
      title: '通知',
      clearAll: '清除全部',
      noNotifications: '暫無通知'
    },
    group: {
      fontMissed: '字型缺失',
      fontMissedSummary: '共 {count} 條字型相關訊息，點擊展開查看詳情',
      unsupportedEntities: '不支援的圖元',
      unsupportedEntitiesSummary: '共 {count} 條解析相關訊息，點擊展開查看詳情',
      genericSummary: '共 {count} 條訊息，點擊展開查看詳情'
    },
    time: {
      justNow: '剛剛',
      minutesAgo: '{count} 分鐘前',
      hoursAgo: '{count} 小時前',
      daysAgo: '{count} 天前'
    },
    title: {
      failedToOpenFile: '無法開啟檔案',
      failedToOpenFileWorkerOom: '記憶體不足',
      failedToOpenFileWorkerTimeout: '開啟超時',
      failedToOpenFileFontLoadFailed: '字型載入失敗',
      failedToOpenFileLicenseExpired: '許可證已過期',
      failedToOpenFileLicenseInvalid: '許可證無效',
      fontNotFound: '找不到字型',
      fontNotLoaded: '無法載入字型',
      parsingWarning: '解析圖面問題',
      systemMessage: '系統訊息',
      systemWarning: '系統警告',
      systemError: '系統錯誤',
      systemInfo: '系統資訊'
    }
  },
  unsavedGuard: {
    title: '圖面尚有未儲存的修改',
    message:
      '偵測到返回操作，直接離開可能會遺失尚未下載儲存的修改。建議先儲存為 DXF，或繼續留在圖面編輯。',
    saveDxf: '儲存為 DXF 並留在此頁',
    stay: '繼續編輯',
    discardLeave: '不儲存離開'
  },
  tablet: {
    allTools: '全部工具',
    home: '首頁',
    newLayout: '新增配置',
    renameLayout: '重新命名配置',
    deleteLayout: '刪除配置',
    createViewport: '建立視口 (MVIEW)',
    enterViewport: '進入視埠',
    exitViewport: '退回配置',
    viewportModelActive: '視埠模型中',
    viewportLockedShort: '已鎖定',
    desktopMode: '桌面版',
    backupCli: '指令',
    backupCliTooltip: '顯示/隱藏備用命令列',
    save: '儲存',
    undo: '復原',
    redo: '重做',
    dockTitle: '常用',
    dockCollapse: '收合常用列',
    dockExpand: '常用工具',
    dockGuide: '說明',
    selectMode: '選取',
    panMode: '平移',
    measureShort: '測距',
    guideTitle: '平板操作快速指南',
    guideModeLabel: '選取與平移',
    guideModeDesc:
      '切換「選取」可輕點選物件或長按拖曳框選；切換「平移」可用單指滑動畫面；雙指拖曳隨時可縮放與平移。',
    guideDrawLabel: '繪圖與精準距離',
    guideDrawDesc:
      '畫線點第 1 點後，可隨時開關「鎖點／正交」並滑選方向；點底部「長度」或「尺寸」可直覺切換「定距／距離＋角度／座標」面板直接輸入，不需背語法。',
    guideGestureLabel: '手勢與可移動操作列',
    guideGestureDesc:
      '雙指輕點＝復原 · 三指輕點＝重做 · 選取後「三指下滑」或「筆快速塗劃」直接刪除。工具列「分類」按鈕長按往上下左右滑動可快速切頁；「選取/平移/拖放」小條及主工具列皆可自由拖放位置與縮放。',
    guidePwaLabel: '加到主畫面 (像 App 使用)',
    guidePwaDesc:
      'iPad Safari 點「分享 → 加入主畫面」；Android Chrome / Edge 點右上角選單「安裝應用程式 / 加到主畫面」，即可全螢幕啟動。',
    contextIdle: '繪圖',
    contextSelection: '選取',
    contextCommand: '指令',
    adjust: '調整',
    adjustTitle: '自訂工具列與觸控筆操作',
    dockPosition: '工具列位置',
    dockLeft: '靠左直列',
    dockTop: '頂部橫列',
    sessionPanelSide: '指令與長度輸入面板位置',
    sideRight: '右側邊欄',
    sideLeft: '左側邊欄',
    sideBottom: '底部',
    penPickMode: '觸控筆落點方式',
    penDragRelease: '拖曳對位・抬筆落點',
    penDragReleaseShort: '拖放',
    penDragReleaseHint:
      '下筆即顯示零偏移十字準星並即時鎖點，抬筆落點；若移回工具列才抬筆則取消不畫。',
    penTwoStep: '靶心預覽・確認落點',
    penTwoStepShort: '靶心✓',
    penTwoStepHint:
      '首筆輕點先放目標靶心，可縮放確認位置後，再點一次靶心或按「確定」才真正落點。',
    penOnlyShort: '純筆',
    penOnlyHint:
      '開啟防誤觸後，手指僅負責雙指平移縮放，只有觸控筆能繪圖與點選。',
    penStagedHint: '已放置目標靶心 — 再點靶心或按「確定」落點',
    sheetSize: '圖層與屬性面板尺寸',
    sheetCompact: '精簡緊湊',
    sheetStandard: '標準寬度',
    radialDiscBackup: '浮動圓盤 (備用開關)',
    layerShort: '圖層',
    deselectShort: '取消選',
    cancelShort: '取消',
    confirmShort: '確定',
    undoStepShort: '放棄(U)',
    inputDistanceShort: '尺寸',
    propertiesShort: '屬性',
    moveShort: '移動',
    copyShort: '複製',
    rotateShort: '旋轉',
    eraseShort: '刪除',
    additiveSelect: '+ 加選',
    additiveShort: '加選',
    additiveSelectHint: '切換多選模式（點擊累加或取消選取多個物件）',
    boxOnce: '框選',
    boxOnceShort: '框選',
    boxOnceHint: '點一下即可直接單指拖曳拉出窗選／跨選框（免等長按）',
    modelSpace: '模型',
    quickSwapDrawModify: '繪↔修',
    zoomPrevShort: '上視圖',
    dimAlignedShort: '對齊標',
    catDraw: '繪圖',
    catModify: '修改',
    catMeasure: '量測',
    catView: '輔助',
    catHoldSwipeHint: '長按此處向上／下／左／右滑動切換分類；短按開啟選單',
    catSwipeLabel: '切換分類',
    catPrevLabel: '上頁',
    catNextLabel: '下頁',
    openSettings: '工作區與細部設定',
    openSettingsShort: '設定',
    openFullSettings: '前往完整工具庫與細節設定 →',
    navPodTitle: '互動模式列（選取 / 平移 / 拖放）',
    navPlacementLabel: '選取／平移／拖放位置',
    navPlacementFloating: '獨立浮動（可任意拖曳）',
    navPlacementDocked: '收納回主工具列',
    navOrientationLabel: '互動列方向',
    navOrientHorizontal: '橫向排列',
    navOrientVertical: '直向排列',
    navReset: '重設互動列位置',
    navDragHint: '拖曳 ⋮⋮ 自由擺放選取／平移／拖放位置',
    hubSearchPlaceholder: '搜尋指令或設定（例如：圓、圖層、鎖點、刪除、正交…）',
    hubSearchEmpty: '找不到符合「{query}」的指令或設定，請試試其他關鍵字',
    hubStatusSummary: '目前精準與操作設定',
    osnapModesTitle: '物件鎖點明細（點擊複選）',
    osnapEnd: '端點',
    osnapMid: '中點',
    osnapCen: '圓心',
    osnapNod: '節點',
    osnapQua: '四分點',
    osnapInt: '交點',
    osnapPer: '垂足',
    osnapTan: '切點',
    settingsLayoutTitle: '版面、工具列與互動模式配置',
    settingsPrecisionTitle: '繪圖、鎖點與觸控筆控制',
    annotationScaleLabel: '注釋比例 (CANNOSCALE)',
    annoAllVisibleToggle: '顯示全部注釋性物件 (ANNOALLVISIBLE)',
    settingsGesturesTitle: '手勢捷徑與輔助功能',
    orthoShort: '正交',
    osnapShort: '鎖點',
    polarShort: '極座',
    gridShort: '格線',
    zoomWinShort: '窗縮',
    markupCloudShort: '雲批',
    markupFreeShort: '手寫',
    clearMeasShort: '清測',
    dragHandleHint: '按住拖曳可任意移動工具列位置',
    resizeHandleHint: '按住拖曳可縮放工具列大小',
    dockScale: '工具列縮放比例 ({pct}%)',
    dockScaleReset: '重設位置與大小',
    dockDragTip: '按住頂部 ⋮⋮ 可任意移動位置，拖曳右下角 ↘ 可縮放大小。',
    deleteGesture: '選取後快速刪除手勢',
    deleteGestureBoth: '三指下滑＋筆劃除',
    deleteGestureSwipe: '三指下滑',
    deleteGestureScribble: '觸控筆劃除',
    deleteGestureOff: '關閉',
    deleteGestureHint:
      '選取物件後，三指同時向下滑動，或用觸控筆在畫布左右快速來回劃除（2 次轉折）即可快速刪除；雙指輕點可立刻復原。',
    doubleTapZoomToggle: '雙擊空白處縮放全圖 (Zoom All)',
    autoDraftToggle: '自動暫存本機復原草稿 (IndexedDB)',
    drawNoPlotLayersToggle: '開檔時顯示不列印圖層 (No-Plot)',
    saveDraftNow: '立即暫存',
    saveDraftSuccess: '已暫存復原草稿至本機。',
    saveDraftNoChanges: '目前沒有未儲存的變更。',
    saveDraftFailed: '暫存草稿失敗。',
    clearDraftNow: '清除草稿',
    favoritesGroup: '釘選常用指令',
    recentGroup: '最近使用',
    dimContinueShort: '連續標註',
    longPressSensitivity: '長按框選／放大鏡延遲 ({ms} ms)',
    directOsnapCommit: 'OSNAP 吸點時直接出圖（僅空地鎖方向）',
    autoPenLock: '智慧筆優先防手掌誤觸（筆動後 2 秒鎖手指）',
    penBarrelAction: '觸控筆側鍵功能',
    barrelNone: '關閉',
    barrelConfirm: '確認 ✓',
    barrelOrtho: '切換正交',
    barrelOsnap: '切換鎖點',
    lineStageToggle: '畫線先選方向再控距離／落點',
    lineStageHint:
      '點下起點後，在畫布滑選方向會先預覽靶心（不急著畫出），可隨時開關鎖點/正交，點「尺寸」輸入長度按套用，或按「確定」畫出。',
    discSelection: '選取編輯',
    discDraw: '繪圖常用',
    discCommand: '指令輔助',
    discToggleTitle: '切換圓盤 A / B',
    discBadgeA: 'A 選取',
    discBadgeB: 'B 繪圖',
    discLabel: '快捷圓盤',
    drawerTitle: 'ArcFlow 工具庫',
    drawerSubtitle: '完整 CAD 功能收錄於此，讓畫布保持乾淨',
    selectedCount: '已選 {count} 項',
    currentLayer: '圖層: {name}',
    readOnlyHint: '唯讀模式僅開放檢視與測量工具',
    sectionQuickToggles: '模式與繪圖開關',
    sectionPrecision: '製圖精度輔助',
    close: '關閉',
    gestureGuideTitle: '平板手勢與圓盤操作指南',
    gestureGuideBody:
      '雙指輕點 = 復原 · 三指輕點 = 重做 · 雙擊空白處 = 全圖縮放 · 長按拖曳 = 框選 · 按住圓盤拖曳至扇區鬆手即可快選',
    gesture: {
      undo: '雙指輕點 · 復原',
      redo: '三指輕點 · 重做',
      zoomExtents: '雙擊空白 · 全圖縮放',
      delete: '手勢刪除 · 雙指輕點可復原'
    },
    tabs: {
      file: '檔案與匯出',
      draw: '繪圖與標註',
      modify: '修改與編輯',
      blocksLayers: '圖塊與圖層',
      viewMeasure: '視圖與測量',
      settings: '設定與手勢中心',
      plugins: '擴充外掛'
    },
    actions: {
      move: '移動',
      copy: '複製',
      rotate: '旋轉',
      scale: '縮放',
      mirror: '鏡射',
      erase: '刪除',
      properties: '屬性',
      deselect: '取消選取',
      bedit: '編輯圖塊',
      refedit: '就地編修',
      attedit: '編輯屬性',
      line: '直線',
      pline: '聚合線',
      rectang: '矩形',
      circle: '圓',
      arc: '弧',
      ellipse: '橢圓',
      polygon: '多邊形',
      spline: '雲形線',
      hatch: '剖面線',
      revcloud: '修訂雲',
      xline: '建構線',
      ray: '射線',
      mline: '複線',
      point: '點',
      mtext: '多行文字',
      mleader: '多重引線',
      dimlinear: '線性標註',
      dimaligned: '對齊標註',
      dimangular: '角度標註',
      dimarc: '弧長標註',
      dimradius: '半徑標註',
      dimdiameter: '直徑標註',
      dimordinate: '座標標註',
      dimcontinue: '連續標註',
      dimbaseline: '基線標註',
      trim: '修剪',
      extend: '延伸',
      offset: '偏移',
      fillet: '圓角',
      chamfer: '倒角',
      stretch: '拉伸',
      join: '結合',
      explode: '分解',
      arrayrect: '矩形陣列',
      arraypolar: '環形陣列',
      arraypath: '路徑陣列',
      copyclip: '複製到剪貼簿',
      copybase: '基準點複製',
      cutclip: '剪下',
      pasteclip: '貼上',
      pasteblock: '貼為圖塊',
      pasteorig: '依原座標貼上',
      qnew: '開新圖檔',
      open: '開啟檔案',
      saveDxf: '儲存 DXF',
      exportPdf: '匯出 PDF',
      exportPng: '匯出 PNG',
      convert: '格式轉換',
      units: '圖面單位',
      about: '關於 ArcFlow',
      layer: '圖層管理',
      insert: '插入圖塊',
      block: '建立圖塊',
      blocksPalette: '圖塊面板',
      attdef: '定義屬性',
      bsearch: '圖塊搜尋',
      bdetect: '圖塊偵測',
      xref: '外部參考',
      find: '尋找取代',
      qselect: '快速選取',
      count: '數量統計',
      style: '文字型式',
      dimstyle: '標註型式',
      mleaderstyle: '引線型式',
      pan: '平移',
      zoomExtents: '全圖',
      zoomPrev: '上一視圖',
      zoomWindow: '窗選縮放',
      orbit3d: '3D 環轉',
      view: '具名視圖',
      ucs: 'UCS 座標',
      ucsman: 'UCS 管理',
      readingMode: '純閱讀模式',
      switchBg: '切換底色',
      measureDist: '距離測量',
      measureArea: '面積測量',
      measureAngle: '角度測量',
      measureArc: '弧長測量',
      measurements: '測量紀錄',
      clearMeasures: '清除測量',
      markup: '批註面板',
      markupCloud: '雲形批註',
      markupRect: '框選批註',
      markupFreehand: '手寫批註',
      markupText: '文字批註',
      clearMarkups: '清除批註',
      confirm: '確定',
      cancel: '取消',
      inputDistance: '輸入距離 / 尺寸',
      osnap: '鎖點',
      ortho: '正交',
      polar: '極座標',
      grid: '格線',
      lineWidth: '線寬',
      dynInput: '動態輸入',
      darkTheme: '深色主題',
      fullscreen: '全螢幕',
      options: '進階選項',
      commandLine: '備用命令列',
      radialDisc: '快捷圓盤',
      gestureShortcuts: '多指手勢 (復原/重做)',
      penOnly: '防誤觸 (僅限觸控筆)',
      twoStepPick: '觸控筆兩步落點 (靶心+確定)',
      compactSheets: '緊湊圖層與屬性面板',
      topDockBar: '頂部橫向工具列'
    }
  }
}

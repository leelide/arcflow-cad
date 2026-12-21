export default {
  '3dorbit': {
    exitPrompt: '按 ESC 或 ENTER 結束',
    notAvailable: '3DORBIT 僅可在模型空間中使用'
  },
  arc: {
    startPointOrCenter: '指定圓弧的起點或',
    secondPointOrOptions: '指定圓弧上的第二點或',
    secondPoint: '指定圓弧上的第二點',
    startPoint: '指定圓弧的起點',
    centerPoint: '指定圓弧的圓心',
    endPoint: '指定圓弧的端點',
    endPointOrOptions: '指定圓弧的端點或',
    centerPointOrOptions: '指定圓弧的圓心或',
    includedAngle: '指定圓弧的夾角',
    chordLength: '指定圓弧的弦長',
    tangentDirection: '指定圓弧起點的切線方向',
    radius: '指定圓弧的半徑',
    keywords: {
      center: {
        display: '圓心(C)',
        local: '圓心',
        global: 'Center'
      },
      end: {
        display: '端點(E)',
        local: '端點',
        global: 'End'
      },
      angle: {
        display: '角度(A)',
        local: '角度',
        global: 'Angle'
      },
      chordLength: {
        display: '弦長(L)',
        local: '弦長',
        global: 'ChordLength'
      },
      direction: {
        display: '方向(D)',
        local: '方向',
        global: 'Direction'
      },
      radius: {
        display: '半徑(R)',
        local: '半徑',
        global: 'Radius'
      }
    },
    invalid: {
      threePoint: '三點圓弧無效：三點共線或無法確定圓弧。',
      center: '圓心輸入無效：起點與終點必須在同一圓上。',
      angle: '角度輸入無效：夾角必須大於 0 且小於 360 度。',
      chordLength: '弦長輸入無效：該值超出目前半徑可用範圍。',
      direction: '方向輸入無效：無法根據該切線方向構造圓弧。',
      radius: '半徑輸入無效：指定半徑無法連接起點與終點。'
    }
  },
  circle: {
    center: '指定圓的圓心',
    centerOrOptions: '指定圓的圓心或',
    radius: '指定圓的半徑',
    radiusOrDiameter: '指定圓的半徑或',
    diameter: '指定圓的直徑',
    twoPointFirst: '指定圓直徑的第一個端點',
    twoPointSecond: '指定圓直徑的第二個端點',
    threePointFirst: '指定圓上的第一個點',
    threePointSecond: '指定圓上的第二個點',
    threePointThird: '指定圓上的第三個點',
    keywords: {
      threeP: {
        display: '三點(3P)',
        local: '三點',
        global: '3P'
      },
      twoP: {
        display: '兩點(2P)',
        local: '兩點',
        global: '2P'
      },
      diameter: {
        display: '直徑(D)',
        local: '直徑',
        global: 'Diameter'
      }
    }
  },
  array: {
    selectArray: '選擇陣列',
    notAssociative: '選定的物件不是關聯陣列',
    notInEditState: '目前不在陣列源編輯狀態',
    editStateClosed: '已結束陣列源編輯狀態',
    editOptions: '輸入用於編輯陣列的選項',
    selectType: '輸入陣列類型',
    basePoint: '指定基準點',
    centerPoint: '指定陣列的中心點',
    selectPath: '選擇路徑曲線',
    pathNotCurve: '選定的物件不是有效的路徑曲線',
    pathIsSource: '路徑曲線不能是陣列物件本身，請另選一條曲線',
    rectOptions:
      '選擇掣點以編輯陣列或 [列={columns} 行={rows} 關聯={associative}]',
    polarOptions: '選擇掣點以編輯陣列或 [項目={items} 關聯={associative}]',
    pathOptions: '選擇掣點以編輯陣列或 [基準點 項目={items} 關聯={associative}]',
    associativePrompt: '建立關聯陣列 [{value}]',
    yesNoPrompt: '輸入選項 [{value}]',
    methodPrompt: '輸入路徑方法',
    columnCount: '輸入列數',
    rowCount: '輸入行數',
    itemCount: '輸入項目數',
    columnSpacing: '指定列間距',
    rowSpacing: '指定行間距',
    fillAngle: '指定填充線角度',
    keywords: {
      rectangular: { display: '矩形(R)', local: '矩形', global: 'Rectangular' },
      path: { display: '路徑(PA)', local: '路徑', global: 'Path' },
      polar: { display: '環形(PO)', local: '環形', global: 'Polar' },
      associative: {
        display: '關聯(AS)',
        local: '關聯',
        global: 'Associative'
      },
      count: { display: '數目(COU)', local: '數目', global: 'Count' },
      spacing: { display: '間距(S)', local: '間距', global: 'Spacing' },
      columns: { display: '列(COL)', local: '列', global: 'Columns' },
      rows: { display: '行(R)', local: '行', global: 'Rows' },
      items: { display: '項目(I)', local: '項目', global: 'Items' },
      fillAngle: {
        display: '填充線角度(F)',
        local: '填充線角度',
        global: 'FillAngle'
      },
      rotateItems: {
        display: '旋轉項目(ROT)',
        local: '旋轉項目',
        global: 'RotateItems'
      },
      method: { display: '方法(M)', local: '方法', global: 'Method' },
      alignItems: {
        display: '對齊項目(A)',
        local: '對齊項目',
        global: 'AlignItems'
      },
      base: { display: '基準點(B)', local: '基準點', global: 'Base' },
      divide: { display: '定數等分(D)', local: '定數等分', global: 'Divide' },
      measure: { display: '定距等分(M)', local: '定距等分', global: 'Measure' },
      exit: { display: '結束(X)', local: '結束', global: 'eXit' },
      yes: { display: '是(Y)', local: '是', global: 'Yes' },
      no: { display: '否(N)', local: '否', global: 'No' }
    }
  },
  copy: {
    basePointOrOptions: '指定基準點或',
    displacementOrArray: '指定位移或',
    secondPointOrArray: '指定第二個點或',
    modePrompt: '輸入複製模式選項',
    arrayItemCount: '輸入陣列中的項目數（包括原物件）',
    arraySecondPointOrFit: '指定第二個點或',
    arrayFitSecondPoint: '指定第二個點',
    keywords: {
      displacement: {
        display: '位移(D)',
        local: '位移',
        global: 'Displacement'
      },
      mode: {
        display: '模式(O)',
        local: '模式',
        global: 'Mode'
      },
      multiple: {
        display: '多個(M)',
        local: '多個',
        global: 'Multiple'
      },
      single: {
        display: '單個(S)',
        local: '單個',
        global: 'Single'
      },
      array: {
        display: '陣列(A)',
        local: '陣列',
        global: 'Array'
      },
      fit: {
        display: '布滿(F)',
        local: '布滿',
        global: 'Fit'
      }
    }
  },
  copybase: {
    basePoint: '指定基準點'
  },
  pasteclip: {
    insertionPoint: '指定插入點',
    empty: '剪貼簿中沒有圖形物件'
  },
  pasteorig: {
    sameDrawing: 'PASTEORIG 不能貼上到複製物件的源圖形中'
  },
  pasteblock: {
    insertionPoint: '指定插入點'
  },
  dimlinear: {
    xLine1Point: '指定第一條尺寸界線原點或 <選擇物件>',
    xLine2Point: '指定第二條尺寸界線原點',
    dimLinePoint: '指定尺寸線位置',
    selectObject: '選擇要標註的物件',
    rejectObject: '無法使用 DIMLINEAR 標註該物件。',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    rotationAngle: '指定尺寸線角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' },
      horizontal: { display: '水平(H)', local: '水平', global: 'Horizontal' },
      vertical: { display: '垂直(V)', local: '垂直', global: 'Vertical' },
      rotated: { display: '旋轉(R)', local: '旋轉', global: 'Rotated' }
    }
  },
  dimaligned: {
    xLine1Point: '指定第一條尺寸界線原點或 <選擇物件>',
    xLine2Point: '指定第二條尺寸界線原點',
    dimLinePoint: '指定尺寸線位置',
    selectObject: '選擇要標註的物件',
    rejectObject: '無法使用 DIMALIGNED 標註該物件。',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' }
    }
  },
  dimradius: {
    selectObject: '選擇圓弧或圓',
    rejectObject: '必須選擇圓弧或圓。',
    dimLinePoint: '指定尺寸線位置',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' }
    }
  },
  dimdiameter: {
    selectObject: '選擇圓弧或圓',
    rejectObject: '必須選擇圓弧或圓。',
    dimLinePoint: '指定尺寸線位置',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' }
    }
  },
  dimangular: {
    vertexOrSelect: '指定角的頂點或 <選擇直線>',
    xLine1Point: '指定第一個角度端點',
    xLine2Point: '指定第二個角度端點',
    arcPoint: '指定標註弧線位置',
    selectFirstLine: '選擇第一條直線',
    selectSecondLine: '選擇第二條直線',
    rejectObject: '必須選擇直線。',
    linesParallel: '兩條直線平行，無法求交點。',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' }
    }
  },
  dimarc: {
    selectArc: '選擇圓弧',
    rejectObject: '必須選擇圓弧。',
    arcPoint: '指定弧長標註位置',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' }
    }
  },
  dimordinate: {
    featurePoint: '指定特徵位置',
    leaderEndpoint: '指定引線端點',
    dimensionText: '輸入標註文字',
    textAngle: '指定標註文字的角度',
    keywords: {
      mtext: { display: '多行文字(M)', local: '多行文字', global: 'Mtext' },
      text: { display: '文字(T)', local: '文字', global: 'Text' },
      angle: { display: '角度(A)', local: '角度', global: 'Angle' },
      xdatum: { display: 'X基準(X)', local: 'X基準', global: 'Xdatum' },
      ydatum: { display: 'Y基準(Y)', local: 'Y基準', global: 'Ydatum' }
    }
  },
  dimcontinue: {
    nextPoint: '指定第二條尺寸界線原點或',
    selectDimension: '選擇連續標註',
    rejectObject: '必須選擇線性或角度標註。',
    keywords: {
      select: { display: '選擇(S)', local: '選擇', global: 'Select' }
    }
  },
  dimbaseline: {
    nextPoint: '指定第二條尺寸界線原點或',
    selectDimension: '選擇基準標註',
    rejectObject: '必須選擇線性或角度標註。',
    keywords: {
      select: { display: '選擇(S)', local: '選擇', global: 'Select' }
    }
  },
  ellipse: {
    axisEndpointOrOptions: '指定橢圓的軸端點或',
    arcAxisEndpointOrCenter: '指定橢圓弧的軸端點或',
    center: '指定橢圓中心點',
    firstAxisEndpoint: '指定軸的端點',
    secondAxisEndpoint: '指定軸的另一個端點',
    otherAxisOrRotation: '指定到另一軸的距離或',
    rotationAngle: '指定繞長軸的旋轉角度',
    arcStartAngle: '指定橢圓弧起始角',
    arcEndAngle: '指定橢圓弧終止角',
    keywords: {
      arc: {
        display: '圓弧(A)',
        local: '圓弧',
        global: 'Arc'
      },
      center: {
        display: '中心點(C)',
        local: '中心點',
        global: 'Center'
      },
      rotation: {
        display: '旋轉(R)',
        local: '旋轉',
        global: 'Rotation'
      }
    },
    invalid: {
      axis: '軸輸入無效：軸長必須大於 0。',
      otherAxis: '另一軸輸入無效：距離必須大於 0。',
      rotation: '旋轉輸入無效：計算得到的短軸必須大於 0。'
    }
  },
  explode: {
    notExplodable: '{count} 個物件無法分解',
    minsert: '{count} 個用 MINSERT 插入的圖塊無法分解'
  },
  trim: {
    selectObject: '選擇要修剪的物件，或按住 Shift 鍵選擇要延伸的物件，或',
    selectEdges: '選擇修剪邊或 <全部選擇>',
    modePrompt: '輸入修剪模式選項'
  },
  extend: {
    selectObject: '選擇要延伸的物件，或按住 Shift 鍵選擇要修剪的物件，或',
    selectEdges: '選擇邊界邊或 <全部選擇>',
    modePrompt: '輸入延伸模式選項'
  },
  trimExtend: {
    currentSettings: '目前設定：投影={projection}，邊={edge}，模式={mode}',
    settingValue: {
      none: '無',
      ucs: 'UCS',
      view: '視圖',
      extend: '延伸',
      noExtend: '無',
      quick: '快速',
      standard: '標準'
    },
    projectPrompt: '輸入投影選項',
    edgePrompt: '輸入隱含邊延伸模式',
    fenceFirst: '指定第一個欄選點',
    fenceNext: '指定下一個欄選點',
    crossingFirst: '指定第一個角點',
    crossingSecond: '指定對角點',
    erasePrompt: '選擇要刪除的物件或 <結束>',
    noObject: '未找到物件。',
    noIntersection: '物件未與邊相交。',
    noEdgeInDirection: '該方向上沒有邊。',
    cannotTrim: '無法修剪此物件。',
    cannotExtend: '無法延伸此物件。',
    lockedLayer: '物件位於鎖定的圖層上。',
    nothingToUndo: '已放棄所有操作。',
    keywords: {
      cuttingEdges: {
        display: '修剪邊(T)',
        local: '修剪邊',
        global: 'cuTting'
      },
      boundaryEdges: {
        display: '邊界邊(B)',
        local: '邊界邊',
        global: 'Boundary'
      },
      fence: {
        display: '欄選(F)',
        local: '欄選',
        global: 'Fence'
      },
      crossing: {
        display: '窗交(C)',
        local: '窗交',
        global: 'Crossing'
      },
      mode: {
        display: '模式(O)',
        local: '模式',
        global: 'mOde'
      },
      project: {
        display: '投影(P)',
        local: '投影',
        global: 'Project'
      },
      edge: {
        display: '邊(E)',
        local: '邊',
        global: 'Edge'
      },
      erase: {
        display: '刪除(R)',
        local: '刪除',
        global: 'eRase'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      switchToExtend: {
        display: '切換延伸(X)',
        local: '切換延伸',
        global: 'eXtend'
      },
      switchToTrim: {
        display: '切換修剪(X)',
        local: '切換修剪',
        global: 'Trim'
      },
      quick: {
        display: '快速(Q)',
        local: '快速',
        global: 'Quick'
      },
      standard: {
        display: '標準(S)',
        local: '標準',
        global: 'Standard'
      },
      projectNone: {
        display: '無(N)',
        local: '無',
        global: 'None'
      },
      projectUcs: {
        display: 'UCS(U)',
        local: 'UCS',
        global: 'Ucs'
      },
      projectView: {
        display: '視圖(V)',
        local: '視圖',
        global: 'View'
      },
      edgeExtend: {
        display: '延伸(E)',
        local: '延伸',
        global: 'Extend'
      },
      edgeNoExtend: {
        display: '不延伸(N)',
        local: '不延伸',
        global: 'No'
      }
    }
  },
  join: {
    needTwo: '請至少選擇兩條直線、圓弧或聚合線進行合併。',
    noneJoined: '沒有可合併的物件。',
    eraseFailed: '無法刪除全部源物件，合併已取消。',
    joined: '已合併 {count} 個物件。'
  },
  hatch: {
    prompt: '選擇邊界物件或',
    pickPoint: '拾取內部點或',
    originPoint: '指定填充線圖案的原點',
    select: '選擇要填充線的物件',
    patternName: '輸入填充線圖案名稱',
    scale: '指定填充線圖案比例',
    angle: '指定填充線圖案角度',
    style: '輸入填充線樣式',
    associative: '指定關聯性',
    separate: '是否建立獨立的填充線？',
    nothingToUndo: '沒有可復原的填充線。',
    remove: '選擇要從邊界中刪除的物件',
    nothingToRemove: '沒有可刪除的邊界物件。',
    recreateType: '輸入邊界物件類型',
    recreateAssociate: '是否將填充線與新邊界關聯？',
    nothingToRecreate: '沒有可重建邊界的填充線。',
    regionUnsupported: '暫不支援面域邊界，將改為建立聚合線。',
    invalidBoundary: '所選物件無法構成閉合邊界。',
    noClosedBoundary: '找不到封閉邊界，請點擊封閉區域內部或改用「選擇物件(SO)」。',
    selectObjects: '選擇物件或',
    found: '找到 {count} 個',
    foundTotal: '找到 {count} 個，總計 {total} 個',
    keywords: {
      pickInternal: {
        display: '拾取內部點(K)',
        local: '拾取內部點',
        global: 'picK'
      },
      pick: {
        display: '拾取點(PP)',
        local: '拾取點',
        global: 'PickPoints'
      },
      select: {
        display: '選擇物件(SO)',
        local: '選擇物件',
        global: 'SelectObjects'
      },
      remove: {
        display: '刪除邊界(R)',
        local: '刪除邊界',
        global: 'RemoveBoundaries'
      },
      polyline: {
        display: '聚合線(P)',
        local: '聚合線',
        global: 'Polyline'
      },
      region: {
        display: '面域(R)',
        local: '面域',
        global: 'Region'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      cancel: {
        display: '放棄(C)',
        local: '放棄',
        global: 'Cancel'
      },
      pattern: {
        display: '圖案(P)',
        local: '圖案',
        global: 'Pattern'
      },
      scale: {
        display: '比例(S)',
        local: '比例',
        global: 'Scale'
      },
      angle: {
        display: '角度(A)',
        local: '角度',
        global: 'Angle'
      },
      style: {
        display: '樣式(HS)',
        local: '樣式',
        global: 'HatchStyle'
      },
      associative: {
        display: '關聯(AS)',
        local: '關聯',
        global: 'AssociativeMode'
      },
      separate: {
        display: '獨立(SE)',
        local: '獨立',
        global: 'SEparate'
      },
      normal: {
        display: '普通(N)',
        local: '普通',
        global: 'Normal'
      },
      outer: {
        display: '外部(O)',
        local: '外部',
        global: 'Outer'
      },
      ignore: {
        display: '忽略(I)',
        local: '忽略',
        global: 'Ignore'
      },
      yes: {
        display: '是(Y)',
        local: '是',
        global: 'Yes'
      },
      no: {
        display: '否(N)',
        local: '否',
        global: 'No'
      }
    }
  },
  hideobjects: {
    hidden: '個物件已隱藏',
    restored: '個物件已恢復顯示',
    nothingToRestore: '沒有可恢復顯示的物件'
  },
  entout: {
    longSidePrompt: '輸入預覽圖長邊像素尺寸',
    exported: '個物件預覽已匯出',
    skipped: '個物件已跳過',
    failed: {
      'no-preview-root': '無法為所選物件構建預覽幾何',
      'no-bounds': '無法計算所選物件的預覽範圍',
      'capture-failed': '無法渲染圖元預覽圖',
      'download-failed': '預覽已渲染，但 PNG 下載失敗'
    }
  },
  layer: {
    main: '輸入選項',
    listSummary: '圖層列表已輸出到瀏覽器主控台',
    emptyInput: '未輸入圖層名。',
    newPrompt: '輸入新增圖層名稱（可用逗號分隔多個）',
    makePrompt: '輸入要建立並設為目前的圖層名',
    setPrompt: '輸入要設為目前的圖層名',
    onPrompt: '輸入要開啟的圖層名',
    offPrompt: '輸入要關閉的圖層名',
    freezePrompt: '輸入要凍結的圖層名',
    thawPrompt: '輸入要解凍的圖層名',
    lockPrompt: '輸入要鎖定的圖層名',
    unlockPrompt: '輸入要解鎖的圖層名',
    colorLayerPrompt: '輸入要修改顏色的圖層名',
    colorValuePrompt: '輸入顏色（ACI 1-255、RGB 如 255,0,0 或顏色名）',
    invalidColor: '顏色輸入無效。',
    descriptionLayerPrompt: '輸入要修改說明的圖層名',
    descriptionValuePrompt: '輸入新的圖層說明',
    created: '已建立圖層數量',
    alreadyExists: '圖層已存在',
    notFound: '未找到圖層',
    cannotChangeCurrent: '不能關閉或凍結目前圖層。',
    keywords: {
      list: {
        display: '?(?)',
        local: '?',
        global: '?'
      },
      make: {
        display: '建立並置為目前(M)',
        local: '建立並置為目前',
        global: 'Make'
      },
      set: {
        display: '置為目前(S)',
        local: '置為目前',
        global: 'Set'
      },
      new: {
        display: '新增(N)',
        local: '新增',
        global: 'New'
      },
      on: {
        display: '開啟(ON)',
        local: '開啟',
        global: 'On'
      },
      off: {
        display: '關閉(OF)',
        local: '關閉',
        global: 'Off'
      },
      color: {
        display: '顏色(C)',
        local: '顏色',
        global: 'Color'
      },
      freeze: {
        display: '凍結(F)',
        local: '凍結',
        global: 'Freeze'
      },
      thaw: {
        display: '解凍(T)',
        local: '解凍',
        global: 'Thaw'
      },
      lock: {
        display: '鎖定(L)',
        local: '鎖定',
        global: 'Lock'
      },
      unlock: {
        display: '解鎖(U)',
        local: '解鎖',
        global: 'Unlock'
      },
      description: {
        display: '說明(D)',
        local: '說明',
        global: 'Description'
      }
    }
  },
  layon: {
    alreadyOn: '所有圖層都已經開啟。',
    turnedOn: '已開啟圖層數量'
  },
  laycur: {
    prompt: '選擇要更改到目前圖層的物件',
    currentLayerNotFound: '未找到目前圖層。',
    noObjects: '沒有選擇有效物件。',
    alreadyCurrent: '所選物件已位於目前圖層。',
    changed: '已將物件更改到目前圖層'
  },
  layfrz: {
    prompt: '選擇要凍結其圖層的物件或',
    invalidSelection: '所選物件無效。',
    settingsPrompt: '輸入要修改的 LAYFRZ 設定',
    viewportPrompt: '指定視埠凍結行為',
    blockSelectionPrompt: '指定嵌套圖塊選擇行為',
    vpfreezeFallback:
      '目前 viewer 不支援按視埠凍結圖層，已退化為普通 Freeze 行為。',
    nestedSelectionLimited:
      '嵌套圖塊選擇設定會被儲存，但目前拾取仍只能解析頂層物件所在圖層。',
    layerNotFound: '未找到圖層',
    cannotFreezeCurrent: '不能凍結目前圖層。',
    alreadyFrozen: '圖層已處於凍結狀態',
    frozen: '已凍結圖層',
    restored: '已恢復圖層',
    nothingToUndo: '目前沒有可復原的 LAYFRZ 操作。',
    keywords: {
      settings: {
        display: '設定(S)',
        local: '設定',
        global: 'Settings'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      viewports: {
        display: '視埠(V)',
        local: '視埠',
        global: 'Viewports'
      },
      blockSelection: {
        display: '圖塊選擇(B)',
        local: '圖塊選擇',
        global: 'BlockSelection'
      },
      freeze: {
        display: '凍結(F)',
        local: '凍結',
        global: 'Freeze'
      },
      vpfreeze: {
        display: '視埠凍結(V)',
        local: '視埠凍結',
        global: 'Vpfreeze'
      },
      block: {
        display: '圖塊(B)',
        local: '圖塊',
        global: 'Block'
      },
      entity: {
        display: '物件(E)',
        local: '物件',
        global: 'Entity'
      },
      none: {
        display: '無(N)',
        local: '無',
        global: 'None'
      }
    }
  },
  layiso: {
    prompt: '選擇要隔離其圖層的物件或',
    settingsPrompt: '輸入未隔離圖層的處理設定',
    offModePrompt: '輸入未隔離圖層的關閉行為',
    noLayers: '未選擇有效圖層。',
    layerNotFound: '未找到圖層',
    isolated: '已隔離圖層',
    affectedLayers: '受影響圖層數',
    vpfreezeFallback:
      '目前 viewer 不支援按視埠凍結圖層，已退化為普通 Off 行為。',
    lockFadeFallback: '目前 viewer 不支援圖層淡顯顯示，未隔離圖層將僅被鎖定。',
    keywords: {
      settings: {
        display: '設定(S)',
        local: '設定',
        global: 'Settings'
      },
      off: {
        display: '關閉(O)',
        local: '關閉',
        global: 'Off'
      },
      lockAndFade: {
        display: '鎖定並淡顯(L)',
        local: '鎖定並淡顯',
        global: 'LockAndFade'
      },
      vpfreeze: {
        display: '視埠凍結(V)',
        local: '視埠凍結',
        global: 'Vpfreeze'
      }
    }
  },
  laythw: {
    alreadyThawed: '所有圖層都已經解凍。',
    thawed: '已解凍圖層數量'
  },
  layuniso: {
    noPrevious: '沒有可恢復的上一次 LAYISO 圖層狀態。',
    layerNotFound: '未找到圖層',
    nothingRestored: '沒有恢復任何 LAYISO 圖層改動。',
    restored: '已恢復圖層數量'
  },
  laylck: {
    prompt: '選擇要鎖定其圖層的物件',
    invalidSelection: '所選物件無效。',
    layerNotFound: '未找到圖層',
    alreadyLocked: '圖層已處於鎖定狀態',
    locked: '已鎖定圖層'
  },
  layulk: {
    prompt: '選擇要解鎖其圖層的物件',
    invalidSelection: '所選物件無效。',
    layerNotFound: '未找到圖層',
    alreadyUnlocked: '圖層已處於解鎖狀態',
    unlocked: '已解鎖圖層'
  },
  layoff: {
    prompt: '選擇要關閉其圖層的物件或',
    invalidSelection: '所選物件無效。',
    settingsPrompt: '輸入要修改的 LAYOFF 設定',
    viewportPrompt: '指定視埠行為',
    blockSelectionPrompt: '指定嵌套圖塊選擇行為',
    vpfreezeFallback:
      '目前 viewer 不支援按視埠關閉圖層，已退化為普通 Off 行為。',
    nestedSelectionLimited:
      '嵌套圖塊選擇設定會被儲存，但目前拾取仍只能解析頂層物件所在圖層。',
    layerNotFound: '未找到圖層',
    cannotTurnOffCurrent: '不能關閉目前圖層。',
    alreadyOff: '圖層已處於關閉狀態',
    turnedOff: '已關閉圖層',
    restored: '已恢復圖層',
    nothingToUndo: '目前沒有可復原的 LAYOFF 操作。',
    keywords: {
      settings: {
        display: '設定(S)',
        local: '設定',
        global: 'Settings'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      viewports: {
        display: '視埠(V)',
        local: '視埠',
        global: 'Viewports'
      },
      blockSelection: {
        display: '圖塊選擇(B)',
        local: '圖塊選擇',
        global: 'BlockSelection'
      },
      off: {
        display: '關閉(O)',
        local: '關閉',
        global: 'Off'
      },
      vpfreeze: {
        display: '視埠凍結(V)',
        local: '視埠凍結',
        global: 'Vpfreeze'
      },
      block: {
        display: '圖塊(B)',
        local: '圖塊',
        global: 'Block'
      },
      entity: {
        display: '物件(E)',
        local: '物件',
        global: 'Entity'
      },
      none: {
        display: '無(N)',
        local: '無',
        global: 'None'
      }
    }
  },
  layerp: {
    restored: '恢復了之前的圖層狀態。',
    noPreviousState: '沒有可恢復的先前圖層狀態。'
  },
  line: {
    firstPoint: '指定第一個點',
    firstPointOrContinue: '請指定第一個點或',
    nextPoint: '指定下一個點',
    nextPointWithOptions: '請指定下一個點或',
    keywords: {
      continue: {
        display: '繼續(C)',
        local: '繼續',
        global: 'Continue'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      close: {
        display: '閉合(C)',
        local: '閉合',
        global: 'Close'
      }
    }
  },
  xline: {
    firstPointOrOptions: '指定點或',
    secondPoint: '指定第二個點',
    throughPoint: '指定穿過點',
    angle: '輸入建構線角度',
    invalidDirection: 'XLINE 的方向無效。',
    keywords: {
      hor: {
        display: '水平(H)',
        local: '水平',
        global: 'Hor'
      },
      ver: {
        display: '垂直(V)',
        local: '垂直',
        global: 'Ver'
      },
      ang: {
        display: '角度(A)',
        local: '角度',
        global: 'Ang'
      }
    }
  },
  ray: {
    startPoint: '指定起點',
    throughPoint: '指定透過點'
  },
  mline: {
    startPointWithOptions: '指定起點或',
    nextPointWithOptions: '指定下一點或',
    justificationPrompt: '輸入對正方式',
    scalePrompt: '指定複線比例',
    stylePrompt: '輸入複線樣式名或 [?] 列出樣式',
    styleNotFound: '未找到複線樣式',
    styleListHeader: '已載入的複線樣式',
    styleListEmpty: '目前圖面沒有已載入的複線樣式。',
    keywords: {
      justification: {
        display: '對正(J)',
        local: '對正',
        global: 'Justification'
      },
      scale: {
        display: '比例(S)',
        local: '比例',
        global: 'Scale'
      },
      style: {
        display: '樣式(ST)',
        local: '樣式',
        global: 'Style'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      close: {
        display: '閉合(C)',
        local: '閉合',
        global: 'Close'
      },
      top: {
        display: '上(T)',
        local: '上',
        global: 'Top'
      },
      zero: {
        display: '零(Z)',
        local: '零',
        global: 'Zero'
      },
      bottom: {
        display: '下(B)',
        local: '下',
        global: 'Bottom'
      }
    }
  },
  measureArc: {
    startPoint: '指定弧的起點',
    throughPoint: '指定弧上的一個點',
    endPoint: '指定弧的終點',
    lockedEndPoint: '指定弧的終點（按 Ctrl 在大弧與小弧之間切換）',
    invalidPoints: '三點共線，無法測量弧長。',
    pickArc: '選擇圓、圓弧或聚合線圓弧',
    noArc: '此處沒有圓或圓弧。請按一下曲線，或選擇三點。',
    keywords: {
      threePoint: {
        display: '三點(T)',
        local: '三點',
        global: 'ThreePoint'
      },
      flipArc: {
        display: '切換大/小弧(F)',
        local: '切換大小弧',
        global: 'Flip'
      }
    }
  },
  measureAngle: {
    vertex: '指定頂點',
    arm1: '指定第一條邊上的點',
    arm2: '指定第二條邊上的點'
  },
  measureArea: {
    firstPoint: '指定第一個點',
    nextPoint: '指定下一個點（或按 Enter 完成）'
  },
  measureDistance: {
    firstPoint: '指定第一個點',
    secondPoint: '指定第二個點'
  },
  measureContinuous: {
    firstPoint: '指定第一個點',
    nextPoint: '指定下一個點（或按 Enter 完成）'
  },
  measurePoint: {
    point: '指定點'
  },
  measurement: {
    import: {
      chooseFile: '選擇測量 sidecar JSON 檔案'
    }
  },
  markup: {
    author: '指定批注作者（將儲存供以後使用）',
    text: {
      point: '指定文字批注點',
      content: '輸入批注文字'
    },
    line: {
      firstPoint: '指定直線批注的第一點',
      secondPoint: '指定直線批注的第二點'
    },
    arrow: {
      firstPoint: '指定箭頭起點',
      secondPoint: '指定箭頭尖端'
    },
    cloud: {
      firstCorner: '指定雲線的第一個角點',
      secondCorner: '指定雲線的對角點'
    },
    rect: {
      firstCorner: '指定矩形的第一個角點',
      secondCorner: '指定矩形的對角點'
    },
    circle: {
      center: '指定圓心',
      radius: '指定圓的半徑'
    },
    shape: {
      calloutOn: '[標註開啟]',
      calloutOff: '[標註關閉]',
      calloutAnchor: '指定標註文字框位置',
      keywords: {
        callout: {
          display: '標註(C)',
          local: '標註',
          global: 'Callout'
        },
        noCallout: {
          display: '無標註(N)',
          local: '無標註',
          global: 'NoCallout'
        }
      }
    },
    highlight: {
      firstCorner: '指定高亮的第一個角點',
      secondCorner: '指定高亮的對角點'
    },
    callout: {
      tip: '指定引線起點，或選擇尚無標註的雲線/矩形/圓外框',
      anchor: '指定標註文字框位置',
      content: '輸入標註文字'
    },
    stamp: {
      kind: '輸入圖章類型 [approved/rejected/revised/for-review/custom]',
      imageUrl: '輸入自訂圖章圖片 URL（可選）',
      caption: '輸入圖章說明文字（可選）',
      point: '指定圖章插入點'
    },
    import: {
      chooseFile: '選擇批注 sidecar JSON 檔案'
    }
  },
  stretch: {
    crossingFirst: '指定窗交的第一個角點',
    crossingSecond: '指定對角點',
    basePointOrDisplacement: '指定基準點或',
    secondPointOrDisplacement: '指定第二個點或',
    displacement: '指定位移',
    nothingStretched: '沒有物件被拉伸。',
    keywords: {
      displacement: {
        display: '位移(D)',
        local: '位移',
        global: 'Displacement'
      }
    }
  },
  move: {
    basePointOrDisplacement: '指定基準點或',
    secondPointOrDisplacement: '指定第二個點或',
    displacement: '指定位移',
    keywords: {
      displacement: {
        display: '位移(D)',
        local: '位移',
        global: 'Displacement'
      }
    }
  },
  offset: {
    distance: '指定偏移距離',
    selectObject: '選擇要偏移的物件，或按 Enter 結束',
    sidePoint: '指定要偏移到的那一側的點',
    invalidDistance: '偏移距離必須大於 0。',
    invalidSelection: '所選物件不能偏移。',
    offsetFailed: '無法在指定側建立偏移曲線。'
  },
  fillet: {
    currentSettings: '目前設定：模式 = {mode}，半徑 = {radius}',
    modeTrim: '修剪',
    modeNoTrim: '不修剪',
    selectFirst: '選擇第一個物件或 [放棄(U)/聚合線(P)/半徑(R)/修剪(T)/多個(M)]',
    selectSecond: '選擇第二個物件，或按住 Shift 選擇物件以應用角點或 [半徑(R)]',
    selectPolyline: '選擇2D 聚合線',
    specifyRadius: '指定圓角半徑',
    trimPrompt: '輸入修剪模式選項 [修剪(T)/不修剪(N)]',
    rejectObject: '無法對該物件進行圓角。',
    rejectPolyline: '選定的物件不是2D 聚合線。',
    invalidRadius: '圓角半徑必須大於或等於零。',
    eraseFailed: '無法刪除全部轉換後的物件，圓角已取消。',
    nothingToUndo: '命令已完全放棄。',
    polylineResult: '已對 {filleted} 個頂點圓角；跳過 {skipped} 個。',
    keywords: {
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      polyline: {
        display: '聚合線(P)',
        local: '聚合線',
        global: 'Polyline'
      },
      radius: {
        display: '半徑(R)',
        local: '半徑',
        global: 'Radius'
      },
      trim: {
        display: '修剪(T)',
        local: '修剪',
        global: 'Trim'
      },
      multiple: {
        display: '多個(M)',
        local: '多個',
        global: 'Multiple'
      },
      trimMode: {
        display: '修剪(T)',
        local: '修剪',
        global: 'Trim'
      },
      noTrim: {
        display: '不修剪(N)',
        local: '不修剪',
        global: 'NoTrim'
      }
    },
    error: {
      invalidRadius: '圓角半徑無效。',
      parallel: '直線平行，無法建立角點圓角。',
      noIntersection: '物件不相交。',
      radiusTooLarge: '圓角半徑對於選定物件過大。',
      noSolution: '無法為選定物件建立圓角。',
      unsupported: '選定物件類型不支援圓角。'
    }
  },
  chamfer: {
    currentSettings:
      '（{mode} 模式）目前倒角距離 Dist1 = {dist1}，Dist2 = {dist2}',
    currentSettingsAngle:
      '（{mode} 模式）目前倒角長度 = {length}，角度 = {angle}',
    modeTrim: '修剪',
    modeNoTrim: '不修剪',
    selectFirst:
      '選擇第一條直線或 [放棄(U)/聚合線(P)/距離(D)/角度(A)/修剪(T)/方式(E)/多個(M)]',
    selectSecond:
      '選擇第二條直線，或按住 Shift 選擇物件以應用角點或 [距離(D)/角度(A)/方式(E)]',
    selectPolyline: '選擇2D 聚合線',
    specifyDist1: '指定第一個倒角距離',
    specifyDist2: '指定第二個倒角距離',
    specifyLength: '指定第一條直線上的倒角長度',
    specifyAngle: '指定第一條直線的倒角角度',
    trimPrompt: '輸入修剪模式選項 [修剪(T)/不修剪(N)]',
    methodPrompt: '輸入倒角方式 [距離(D)/角度(A)]',
    rejectObject: '無法對該物件進行倒角。',
    rejectPolyline: '選定的物件不是2D 聚合線。',
    eraseFailed: '無法刪除全部轉換後的物件，倒角已取消。',
    nothingToUndo: '命令已完全放棄。',
    polylineResult: '已對 {chamfered} 個頂點倒角；跳過 {skipped} 個。',
    keywords: {
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      polyline: {
        display: '聚合線(P)',
        local: '聚合線',
        global: 'Polyline'
      },
      distance: {
        display: '距離(D)',
        local: '距離',
        global: 'Distance'
      },
      angle: {
        display: '角度(A)',
        local: '角度',
        global: 'Angle'
      },
      trim: {
        display: '修剪(T)',
        local: '修剪',
        global: 'Trim'
      },
      method: {
        display: '方式(E)',
        local: '方式',
        global: 'Method'
      },
      multiple: {
        display: '多個(M)',
        local: '多個',
        global: 'Multiple'
      },
      trimMode: {
        display: '修剪(T)',
        local: '修剪',
        global: 'Trim'
      },
      noTrim: {
        display: '不修剪(N)',
        local: '不修剪',
        global: 'NoTrim'
      },
      distanceMethod: {
        display: '距離(D)',
        local: '距離',
        global: 'Distance'
      },
      angleMethod: {
        display: '角度(A)',
        local: '角度',
        global: 'Angle'
      }
    },
    error: {
      invalidDistance: '倒角距離或角度無效。',
      parallel: '直線平行，無法倒角。',
      noIntersection: '物件不相交。',
      distanceTooLarge: '倒角距離對於選定物件過大。',
      noSolution: '無法為選定物件建立倒角。',
      unsupported: '選定物件類型不支援倒角。'
    }
  },
  leader: {
    startPoint: '指定引線起點',
    nextPoint: '指定下一點',
    nextPointOrOptions: '指定下一點或 [注釋(A)/格式(F)/放棄(U)]',
    formatPrompt: '輸入引線格式選項 [雲形線(S)/直線(T)/箭頭(A)/無(N)]',
    annotationText: '輸入注釋文字的第一行或 <選項>',
    nextAnnotationLine: '輸入注釋文字的下一行',
    annotationOptions:
      '輸入注釋選項 [公差(Tolerance)/複製(C)/圖塊(B)/無(N)/多行文字(M)]',
    selectAnnotation: '選擇要複製的注釋物件',
    rejectAnnotation: '該物件不能用作引線注釋。',
    toleranceUnavailable: '目前版本尚不支援形位公差對話方塊。',
    keywords: {
      annotation: {
        display: '注釋(A)',
        local: '注釋',
        global: 'Annotation'
      },
      format: { display: '格式(F)', local: '格式', global: 'Format' },
      undo: { display: '放棄(U)', local: '放棄', global: 'Undo' },
      spline: {
        display: '雲形線(S)',
        local: '雲形線',
        global: 'Spline'
      },
      straight: {
        display: '直線(T)',
        local: '直線',
        global: 'STraight'
      },
      arrow: { display: '箭頭(A)', local: '箭頭', global: 'Arrow' },
      none: { display: '無(N)', local: '無', global: 'None' },
      tolerance: {
        display: '公差(Tolerance)',
        local: '公差',
        global: 'Tolerance'
      },
      copy: { display: '複製(C)', local: '複製', global: 'Copy' },
      block: { display: '圖塊(B)', local: '圖塊', global: 'Block' },
      mtext: {
        display: '多行文字(M)',
        local: '多行文字',
        global: 'Mtext'
      }
    }
  },
  mleader: {
    arrowheadOrOptions:
      '指定引線箭頭位置或 [引線基線優先(L)/內容優先(C)/選項(O)]',
    landingLocation: '指定引線基線位置',
    landingFirstPoint: '指定引線基線位置',
    arrowheadLocation: '指定引線箭頭位置',
    contentLocation: '指定內容位置',
    nextPoint: '指定下一點',
    optionsPrompt:
      '輸入選項 [引線類型(T)/基線(A)/內容類型(C)/最大點數(M)/第一角度(F)/第二角度(S)/結束選項(X)]',
    leaderTypePrompt: '選擇引線類型 [直線(S)/雲形線(P)/無(N)]',
    landingPrompt: '是否使用基線 [是(Y)/否(N)]',
    landingLength: '指定基線距離',
    contentTypePrompt: '選擇內容類型 [圖塊(B)/多行文字(M)/無(N)]',
    maxPoints: '輸入引線的最大點數',
    firstAngle: '輸入第一角度約束',
    secondAngle: '輸入第二角度約束',
    keywords: {
      landingFirst: {
        display: '引線基線優先(L)',
        local: '引線基線優先',
        global: 'Landing first'
      },
      contentFirst: {
        display: '內容優先(C)',
        local: '內容優先',
        global: 'Content first'
      },
      options: { display: '選項(O)', local: '選項', global: 'Options' },
      leaderType: {
        display: '引線類型(T)',
        local: '引線類型',
        global: 'Leader type'
      },
      landing: { display: '基線(A)', local: '基線', global: 'lAnding' },
      contentType: {
        display: '內容類型(C)',
        local: '內容類型',
        global: 'Content type'
      },
      maxpoints: {
        display: '最大點數(M)',
        local: '最大點數',
        global: 'Maxpoints'
      },
      firstAngle: {
        display: '第一角度(F)',
        local: '第一角度',
        global: 'First angle'
      },
      secondAngle: {
        display: '第二角度(S)',
        local: '第二角度',
        global: 'Second angle'
      },
      exitOptions: {
        display: '結束選項(X)',
        local: '結束選項',
        global: 'eXit options'
      },
      straight: {
        display: '直線(S)',
        local: '直線',
        global: 'Straight'
      },
      spline: {
        display: '雲形線(P)',
        local: '雲形線',
        global: 'sPline'
      },
      noneLeader: { display: '無(N)', local: '無', global: 'None' },
      yes: { display: '是(Y)', local: '是', global: 'Yes' },
      no: { display: '否(N)', local: '否', global: 'No' },
      block: { display: '圖塊(B)', local: '圖塊', global: 'Block' },
      mtext: {
        display: '多行文字(M)',
        local: '多行文字',
        global: 'Mtext'
      },
      none: { display: '無(N)', local: '無', global: 'None' }
    }
  },
  mleaderedit: {
    selectMLeader: '選擇多重引線',
    rejectMLeader: '必須選擇多重引線。',
    arrowheadOrRemove: '指定引線箭頭位置或 [刪除引線(R)]',
    selectLeaderToRemove: '指定要刪除的引線或按 Enter 結束',
    cannotRemoveLast: '無法刪除該多重引線的最後一條引線。',
    noLeaderAtPoint: '在該點未找到引線。',
    keywords: {
      remove: {
        display: '刪除引線(R)',
        local: '刪除',
        global: 'Remove'
      }
    }
  },
  mtext: {
    point: '指定多行文本插入點'
  },
  bmpout: {
    boundsFirstCorner: '指定邊界的第一個角點',
    boundsSecondCorner: '指定對角點',
    longSidePrompt: '輸入長邊像素大小'
  },
  jpgout: {
    boundsFirstCorner: '指定邊界的第一個角點',
    boundsSecondCorner: '指定對角點',
    longSidePrompt: '輸入長邊像素大小'
  },
  pngout: {
    boundsFirstCorner: '指定邊界的第一個角點',
    boundsSecondCorner: '指定對角點',
    longSidePrompt: '輸入長邊像素大小'
  },
  imageattach: {
    insertionPoint: '指定插入點：',
    scale: '指定比例因子：',
    rotation: '指定旋轉角度：',
    invalidScale: '比例因子必須大於 0。',
    decodeFailed: '無法讀取所選圖像檔案。'
  },
  insert: {
    blockName: '輸入圖塊名：',
    insertionPoint: '指定插入點：',
    scale: '指定比例因子：',
    rotation: '指定旋轉角度：',
    invalidScale: '比例因子必須大於 0。',
    invalidBlockName: '無效的圖塊名。',
    blockNotFound: '未找到圖塊',
    xrefNotAllowed: '不能使用 -INSERT 插入外部參考。',
    circularRef: '圖塊不能包含對自身的參照（“{name}”）。'
  },
  xattach: {
    insertionPoint: '指定插入點：',
    scale: '指定比例因子：',
    rotation: '指定旋轉角度：',
    invalidScale: '比例因子必須大於 0。',
    unsupportedFile: '請選擇 DWG 或 DXF 檔案。',
    loading: '正在載入外部參考...',
    loadFailed: '無法讀取所選圖形檔案。'
  },
  clip: {
    clippingOption: '輸入剪裁選項',
    noImage: '未選擇圖像。',
    noClipableObject: '未選擇可剪裁物件。請選擇圖像、圖塊或外部參考。',
    mixedSelection: '請在同一次 CLIP 中僅選擇圖像，或僅選擇圖塊/外部參考，不要混選。',
    noClippingBoundary: '所選物件上未找到剪裁邊界。',
    deleteOldBoundary: '是否刪除舊邊界？',
    outsideMode: '外部模式 — 將隱藏邊界外的物件。指定剪裁邊界',
    insideMode: '內部模式 — 將隱藏邊界內的物件。指定剪裁邊界',
    firstCorner: '指定第一個角點：',
    oppositeCorner: '指定對角點：',
    firstPoint: '指定第一個點：',
    nextPoint: '指定下一點：',
    nextPointOrEnter: '指定下一點或按 Enter 完成：',
    needThreePoints: '多邊形邊界至少需要三個點。',
    selectPolyline: '選擇聚合線：',
    rejectPolyline: '需要聚合線。',
    invalidPolyline: '聚合線必須僅含直線段，且至少有三個頂點。',
    invalidRectangle: '兩個角點必須構成有面積的矩形。',
    invalidBoundary: '無法在所選圖像上建立有效的剪裁邊界。',
    keywords: {
      on: { display: '開(ON)', local: '開', global: 'ON' },
      off: { display: '關(OFF)', local: '關', global: 'OFF' },
      delete: { display: '刪除(D)', local: '刪除', global: 'Delete' },
      new: { display: '新增邊界(N)', local: '新增', global: 'New' },
      select: { display: '選擇聚合線(S)', local: '選擇', global: 'Select' },
      polygonal: { display: '多邊形(P)', local: '多邊形', global: 'Polygonal' },
      rectangular: {
        display: '矩形(R)',
        local: '矩形',
        global: 'Rectangular'
      },
      invert: { display: '反轉剪裁(I)', local: '反轉', global: 'Invert' },
      yes: { display: '是(Y)', local: '是', global: 'Yes' },
      no: { display: '否(N)', local: '否', global: 'No' }
    }
  },
  xclip: {
    clippingOption: '輸入剪裁選項',
    noBlockReference: '未選擇圖塊或外部參考。',
    noClippingBoundary: '所選物件上未找到剪裁邊界。',
    deleteOldBoundary: '是否刪除舊邊界？',
    outsideMode: '外部模式 — 將隱藏邊界外的物件。指定剪裁邊界',
    insideMode: '內部模式 — 將隱藏邊界內的物件。指定剪裁邊界',
    firstCorner: '指定第一個角點：',
    oppositeCorner: '指定對角點：',
    firstPoint: '指定第一個點：',
    nextPoint: '指定下一點：',
    nextPointOrEnter: '指定下一點或按 Enter 完成：',
    needThreePoints: '多邊形邊界至少需要三個點。',
    selectPolyline: '選擇聚合線：',
    rejectPolyline: '需要聚合線。',
    invalidPolyline: '聚合線必須閉合、僅含直線段，且至少有三個頂點。',
    invalidRectangle: '兩個角點必須構成有面積的矩形。',
    frontClipPoint: '指定前向剪裁點或',
    backClipPoint: '指定後向剪裁點或',
    clipDistance: '指定距邊界的距離：',
    keywords: {
      on: { display: '開(ON)', local: '開', global: 'ON' },
      off: { display: '關(OFF)', local: '關', global: 'OFF' },
      clipdepth: {
        display: '剪裁深度(C)',
        local: '剪裁深度',
        global: 'Clipdepth'
      },
      delete: { display: '刪除(D)', local: '刪除', global: 'Delete' },
      polyline: { display: '聚合線(P)', local: '聚合線', global: 'Polyline' },
      new: { display: '新增邊界(N)', local: '新增', global: 'New' },
      select: { display: '選擇聚合線(S)', local: '選擇', global: 'Select' },
      polygonal: { display: '多邊形(P)', local: '多邊形', global: 'Polygonal' },
      rectangular: {
        display: '矩形(R)',
        local: '矩形',
        global: 'Rectangular'
      },
      invert: { display: '反轉剪裁(I)', local: '反轉', global: 'Invert' },
      distance: { display: '距離(D)', local: '距離', global: 'Distance' },
      remove: { display: '刪除(R)', local: '刪除', global: 'Remove' },
      yes: { display: '是(Y)', local: '是', global: 'Yes' },
      no: { display: '否(N)', local: '否', global: 'No' }
    }
  },
  point: {
    point: '指定點'
  },
  polygon: {
    numberOfSides: '輸入邊數',
    centerOrEdge: '指定多邊形中心點或',
    radiusOrType: '輸入選項',
    edgeStart: '指定邊的第一個端點',
    edgeEnd: '指定邊的第二個端點',
    keywords: {
      edge: {
        display: '邊(E)',
        local: '邊',
        global: 'Edge'
      },
      inscribed: {
        display: '內接于圓(I)',
        local: '內接于圓',
        global: 'Inscribed'
      },
      circumscribed: {
        display: '外切于圓(C)',
        local: '外切于圓',
        global: 'Circumscribed'
      }
    },
    invalid: {
      sides: '邊數無效：請輸入 3 到 1024 之間的整數。',
      radius: '半徑無效：半徑必須大於 0。',
      edge: '邊無效：邊長必須大於 0。'
    }
  },
  polyline: {
    firstPoint: '指定第一個點',
    nextPoint: '指定下一個點（或按 Enter 完成）',
    nextPointWithOptions: '請指定下一個點或',
    nextPointWithArcOptions: '請指定下一個點或',
    keywords: {
      arc: {
        display: '圓弧(A)',
        local: '圓弧',
        global: 'Arc'
      },
      length: {
        display: '長度(L)',
        local: '長度',
        global: 'Length'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      close: {
        display: '閉合(C)',
        local: '閉合',
        global: 'Close'
      },
      line: {
        display: '直線(L)',
        local: '直線',
        global: 'Line'
      },
      angle: {
        display: '角度(A)',
        local: '角度',
        global: 'Angle'
      },
      center: {
        display: '圓心(C)',
        local: '圓心',
        global: 'Center'
      },
      direction: {
        display: '方向(D)',
        local: '方向',
        global: 'Direction'
      },
      secondPoint: {
        display: '第二點(P)',
        local: '第二點',
        global: 'SecondPoint'
      },
      radius: {
        display: '半徑(R)',
        local: '半徑',
        global: 'Radius'
      },
      width: {
        display: '寬度(W)',
        local: '寬度',
        global: 'Width'
      },
      halfwidth: {
        display: '半寬(H)',
        local: '半寬',
        global: 'Halfwidth'
      }
    },
    arcAngle: '指定弧角度',
    arcCenter: '指定圓心',
    arcDirection: '指定圓弧起點的切線方向',
    arcSecondPoint: '指定弧上的第二點',
    arcEndPoint: '指定弧的終點',
    arcRadius: '指定弧半徑',
    segmentLength: '指定直線長度',
    startWidth: '指定起點寬度',
    endWidth: '指定終點寬度',
    startHalfwidth: '指定起點半寬',
    endHalfwidth: '指定終點半寬'
  },
  mirror: {
    firstPoint: '指定鏡射線的第一點',
    secondPoint: '指定鏡射線的第二點',
    eraseSource: '是否刪除源物件？',
    keywords: {
      yes: {
        display: '是(Y)',
        local: '是',
        global: 'Yes'
      },
      no: {
        display: '否(N)',
        local: '否',
        global: 'No'
      }
    },
    invalid: {
      mirrorLine: '鏡射線無效：兩點必須不同。'
    }
  },
  rotate: {
    basePoint: '指定基準點',
    rotationAngleOrOptions: '指定旋轉角度或',
    referenceAngleOrPoints: '指定參考角或',
    firstReferencePoint: '指定參考角的第一點',
    secondReferencePoint: '指定第二點',
    newAngle: '指定新角度',
    keywords: {
      copy: {
        display: '複製(C)',
        local: '複製',
        global: 'Copy'
      },
      reference: {
        display: '參照(R)',
        local: '參照',
        global: 'Reference'
      },
      points: {
        display: '點(P)',
        local: '點',
        global: 'Points'
      }
    },
    invalid: {
      referencePoints: '參考點輸入無效：兩點必須不同。'
    }
  },
  scale: {
    basePoint: '指定基準點',
    scaleFactorOrOptions: '指定比例因子或',
    referenceLength: '指定參照長度',
    newLengthOrPoints: '指定新的長度或',
    newLengthFirstPoint: '指定第一點',
    copyMessage: '縮放一組選定物件。',
    keywords: {
      copy: {
        display: '複製(C)',
        local: '複製',
        global: 'Copy'
      },
      reference: {
        display: '參照(R)',
        local: '參照',
        global: 'Reference'
      },
      points: {
        display: '點(P)',
        local: '點',
        global: 'Points'
      }
    },
    invalid: {
      factor: '需要正的非零值。',
      length: '需要正的非零值。'
    }
  },
  rect: {
    firstPoint: '指定第一個角點',
    nextPoint: '指定另一個角點',
    firstPointWithOptions: '指定第一個角點或者',
    otherCornerWithOptions: '指定另一個角點或者',
    dimensionQuadrant: '指定象限角點或 <確認>',
    chamferFirst: '指定第一個倒角距離',
    chamferSecond: '指定第二個倒角距離',
    filletRadius: '指定圓角半徑',
    segmentWidth: '指定矩形線寬',
    elevationValue: '指定標高',
    thicknessValue: '指定厚度',
    rotationAngle: '指定矩形旋轉角度',
    dimensionLength: '指定矩形長度',
    dimensionWidth: '指定矩形寬度',
    areaValue: '指定矩形面積',
    areaLengthOrWidth: '指定矩形長度',
    areaSpecifyWidth: '指定矩形寬度',
    invalidPositive: '輸入無效：請輸入大於 0 的數值。',
    invalidRect: '無法建立矩形：請輸入有效的角點或尺寸。',
    thicknessNotSupported:
      '目前版本暫不支援將矩形厚度寫入圖元，已忽略厚度設定。',
    keywords: {
      chamfer: {
        display: '倒角(C)',
        local: '倒角',
        global: 'Chamfer'
      },
      elevation: {
        display: '標高(E)',
        local: '標高',
        global: 'Elevation'
      },
      fillet: {
        display: '圓角(F)',
        local: '圓角',
        global: 'Fillet'
      },
      thickness: {
        display: '厚度(T)',
        local: '厚度',
        global: 'Thickness'
      },
      width: {
        display: '寬度(W)',
        local: '寬度',
        global: 'Width'
      },
      area: {
        display: '面積(A)',
        local: '面積',
        global: 'Area'
      },
      dimensions: {
        display: '尺寸(D)',
        local: '尺寸',
        global: 'Dimensions'
      },
      rotation: {
        display: '旋轉(R)',
        local: '旋轉',
        global: 'Rotation'
      },
      length: {
        display: '長度(L)',
        local: '長度',
        global: 'Length'
      },
      rectWidth: {
        display: '寬度(W)',
        local: '寬度',
        global: 'Width'
      }
    }
  },
  revcloud: {
    firstCornerOrOptions: '指定第一個角點或',
    firstCorner: '指定第一個角點',
    oppositeCorner: '指定對角點',
    startPoint: '指定起點',
    nextPoint: '指定下一點',
    nextPointOrUndo: '指定下一點或',
    firstPoint: '指定第一個點',
    guideCursor: '沿雲線路徑移動游標（按 Enter 結束）',
    arcLength: '指定圓弧長度',
    selectObject: '選擇物件',
    style: '輸入修訂雲線圓弧樣式',
    reverseDirection: '反轉方向',
    invalidArcLength: '圓弧長度必須大於 0。',
    invalidObject: '所選物件無法轉換為修訂雲線。',
    keywords: {
      arcLength: {
        display: '圓弧長度(A)',
        local: '圓弧長度',
        global: 'ArcLength'
      },
      object: {
        display: '物件(O)',
        local: '物件',
        global: 'Object'
      },
      rectangular: {
        display: '矩形(R)',
        local: '矩形',
        global: 'Rectangular'
      },
      polygonal: {
        display: '多邊形(P)',
        local: '多邊形',
        global: 'Polygonal'
      },
      freehand: {
        display: '手繪(F)',
        local: '手繪',
        global: 'Freehand'
      },
      style: {
        display: '樣式(S)',
        local: '樣式',
        global: 'Style'
      },
      normal: {
        display: '普通(N)',
        local: '普通',
        global: 'Normal'
      },
      calligraphy: {
        display: '書法(C)',
        local: '書法',
        global: 'Calligraphy'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      yes: {
        display: '是(Y)',
        local: '是',
        global: 'Yes'
      },
      no: {
        display: '否(N)',
        local: '否',
        global: 'No'
      }
    }
  },
  sketch: {
    specifySketch: '指定草圖或',
    sketching: '移動指針進行草圖繪製（按一下或按 Enter 停止）',
    type: '輸入草圖類型',
    increment: '指定草圖增量',
    tolerance: '指定雲形線公差',
    firstPoint: '指定第一個點',
    nextPoint: '指定結束點',
    keywords: {
      type: {
        display: '類型(T)',
        local: '類型',
        global: 'Type'
      },
      increment: {
        display: '增量(I)',
        local: '增量',
        global: 'Increment'
      },
      tolerance: {
        display: '公差(L)',
        local: '公差',
        global: 'Tolerance'
      },
      line: {
        display: '直線(L)',
        local: '直線',
        global: 'Lines'
      },
      polyline: {
        display: '聚合線(P)',
        local: '聚合線',
        global: 'Polyline'
      },
      spline: {
        display: '雲形線(S)',
        local: '雲形線',
        global: 'Spline'
      }
    }
  },
  spline: {
    firstPoint: '指定第一個點',
    nextPoint: '指定下一個點（或按 Enter 完成）',
    firstPointWithOptions: '指定第一個點或',
    nextPointWithFitOptions: '指定下一個點或',
    nextPointWithCvOptions: '指定下一個控制頂點或',
    methodPrompt: '輸入樣條建立方式',
    knotsPrompt: '輸入節點參數化方式',
    degreePrompt: '指定樣條次數',
    keywords: {
      method: {
        display: '方法(M)',
        local: '方法',
        global: 'Method'
      },
      fit: {
        display: '擬合(F)',
        local: '擬合',
        global: 'Fit'
      },
      cv: {
        display: '控制頂點(C)',
        local: '控制頂點',
        global: 'CV'
      },
      knots: {
        display: '節點(K)',
        local: '節點',
        global: 'Knots'
      },
      degree: {
        display: '次數(D)',
        local: '次數',
        global: 'Degree'
      },
      undo: {
        display: '放棄(U)',
        local: '放棄',
        global: 'Undo'
      },
      close: {
        display: '閉合(C)',
        local: '閉合',
        global: 'Close'
      },
      chord: {
        display: '弦長(C)',
        local: '弦長',
        global: 'Chord'
      },
      sqrtChord: {
        display: '平方根弦長(S)',
        local: '平方根弦長',
        global: 'SqrtChord'
      },
      uniform: {
        display: '均勻(U)',
        local: '均勻',
        global: 'Uniform'
      }
    }
  },
  objectscale: {
    action: '輸入選項',
    scaleName: '輸入注釋比例名稱',
    done: '已更新物件',
    none: '（無）',
    keywords: {
      add: {
        display: '新增(A)',
        local: '新增',
        global: 'Add'
      },
      delete: {
        display: '刪除(D)',
        local: '刪除',
        global: 'Delete'
      },
      list: {
        display: '列表(L)',
        local: '列表',
        global: 'List'
      }
    }
  },
  sysvar: {
    prompt: '請輸入新的值'
  },
  view: {
    enterName: '輸入要恢復的視圖名稱',
    notFound: '未找到視圖“{name}”。'
  },
  zoom: {
    mainPrompt: '指定視窗角點或',
    firstCorner: '指定第一個角點',
    secondCorner: '指定對角點',
    centerPoint: '指定縮放中心點',
    heightOrScale: '輸入高度或比例因子（nX 或 nXP）',
    scaleFactor: '輸入比例因子（nX 或 nXP）',
    keywords: {
      all: {
        display: '全部(A)',
        local: '全部',
        global: 'All'
      },
      center: {
        display: '中心(C)',
        local: '中心',
        global: 'Center'
      },
      extents: {
        display: '範圍(E)',
        local: '範圍',
        global: 'Extents'
      },
      previous: {
        display: '上一個(P)',
        local: '上一個',
        global: 'Previous'
      },
      original: {
        display: '原始視埠(O)',
        local: '原始視埠',
        global: 'Original'
      },
      saved: {
        display: '儲存的視圖(V)',
        local: '儲存的視圖',
        global: 'Saved'
      },
      smart: {
        display: '智慧範圍(I)',
        local: '智慧範圍',
        global: 'Smart'
      },
      scale: {
        display: '比例(S)',
        local: '比例',
        global: 'Scale'
      },
      window: {
        display: '視窗(W)',
        local: '視窗',
        global: 'Window'
      }
    }
  },
  chtml: {
    exportFormat: '匯出格式',
    exportInvisibleLayers: '是否匯出不可見圖層',
    exportLayouts: '是否匯出配置',
    exportEmptyLayouts: '是否匯出空配置',
    background: '背景顏色',
    initialView: '開啟 HTML 時的初始視圖',
    viewerMode: '離線查看器模式',
    enable3DNavigation: '在匯出的 HTML 中啟用三維導航',
    chunkSizeMiB: '每個分片大小（MiB，多檔案包）',
    compressChunks: '是否壓縮分片（多檔案包）',
    keywords: {
      single: {
        display: '單檔案(S)',
        local: '單檔案',
        global: 'Single'
      },
      multi: {
        display: '多檔案包(M)',
        local: '多檔案包',
        global: 'Multi'
      },
      yes: {
        display: '是(Y)',
        local: '是',
        global: 'Yes'
      },
      no: {
        display: '否(N)',
        local: '否',
        global: 'No'
      },
      extents: {
        display: '範圍(E)',
        local: '範圍',
        global: 'Extents'
      },
      current: {
        display: '目前(C)',
        local: '目前',
        global: 'Current'
      },
      view: {
        display: '查看(V)',
        local: '查看',
        global: 'View'
      },
      measure: {
        display: '測量與批注(M)',
        local: '測量與批注',
        global: 'Measure'
      },
      black: {
        display: '黑色(B)',
        local: '黑色',
        global: 'Black'
      },
      white: {
        display: '白色(W)',
        local: '白色',
        global: 'White'
      },
      space: {
        display: '隨空間(S)',
        local: '隨空間',
        global: 'Space'
      }
    }
  },
  cpdf: {
    modelSpaceFit: '模型空間範圍',
    exportLayouts: '是否匯出配置',
    exportEmptyLayouts: '是否匯出空配置',
    textMode: '文字渲染方式',
    colorMode: '顏色模式',
    keywords: {
      extents: {
        display: '範圍(E)',
        local: '範圍',
        global: 'Extents'
      },
      display: {
        display: '顯示(D)',
        local: '顯示',
        global: 'Display'
      },
      smart: {
        display: '智慧(S)',
        local: '智慧',
        global: 'Smart'
      },
      text: {
        display: '文字(T)',
        local: '文字',
        global: 'Text'
      },
      vector: {
        display: '矢量(V)',
        local: '矢量',
        global: 'Vector'
      },
      yes: {
        display: '是(Y)',
        local: '是',
        global: 'Yes'
      },
      no: {
        display: '否(N)',
        local: '否',
        global: 'No'
      },
      color: {
        display: '彩色(C)',
        local: '彩色',
        global: 'Color'
      },
      monochrome: {
        display: '黑白(M)',
        local: '黑白',
        global: 'Monochrome'
      }
    }
  },
  ucs: {
    originOrOptions: '指定 UCS 的原點或',
    pointOnXAxis: '指定 X 軸上的點或',
    pointOnXyPlane: '指定 XY 平面上的點或',
    rotationAngle: '指定繞 {axis} 軸的旋轉角度',
    zAxisOrigin: '指定新的原點',
    pointOnZAxis: '指定 Z 軸正方向上的點',
    selectObject: '選擇要對齊 UCS 的物件',
    namedOption: '輸入選項',
    enterName: '輸入要恢復的 UCS 名稱或 [?]',
    saveName: '輸入用於儲存目前 UCS 的名稱',
    deleteName: '輸入要刪除的 UCS 名稱',
    noPrevious: '目前會話中沒有上一個 UCS。',
    noNamed: '沒有命名 UCS 定義。',
    notFound: '未找到 UCS "{name}"。',
    invalidName: '無效的 UCS 名稱。',
    invalidObject: '無法將 UCS 對齊到所選物件。',
    keywords: {
      named: {
        display: '命名(A)',
        local: '命名',
        global: 'Named'
      },
      object: {
        display: '物件(B)',
        local: '物件',
        global: 'Object'
      },
      previous: {
        display: '上一個(P)',
        local: '上一個',
        global: 'Previous'
      },
      view: {
        display: '視圖(V)',
        local: '視圖',
        global: 'View'
      },
      world: {
        display: '世界(W)',
        local: '世界',
        global: 'World'
      },
      x: {
        display: 'X',
        local: 'X',
        global: 'X'
      },
      y: {
        display: 'Y',
        local: 'Y',
        global: 'Y'
      },
      z: {
        display: 'Z',
        local: 'Z',
        global: 'Z'
      },
      zAxis: {
        display: 'Z 軸(N)',
        local: 'ZAxis',
        global: 'ZAxis'
      },
      apply: {
        display: '應用(L)',
        local: '應用',
        global: 'Apply'
      },
      restore: {
        display: '恢復(R)',
        local: '恢復',
        global: 'Restore'
      },
      save: {
        display: '儲存(S)',
        local: '儲存',
        global: 'Save'
      },
      delete: {
        display: '刪除(D)',
        local: '刪除',
        global: 'Delete'
      },
      list: {
        display: '?(?)',
        local: '?',
        global: '?'
      }
    }
  },
  ucsicon: {
    enterOption: '輸入選項',
    selectableOption: '輸入 UCS 圖示可選擇性選項',
    keywords: {
      on: {
        display: '開(ON)',
        local: '開',
        global: 'ON'
      },
      off: {
        display: '關(OFF)',
        local: '關',
        global: 'OFF'
      },
      all: {
        display: '全部(A)',
        local: '全部',
        global: 'All'
      },
      noorigin: {
        display: '非原點(N)',
        local: '非原點',
        global: 'Noorigin'
      },
      origin: {
        display: '原點(OR)',
        local: '原點',
        global: 'ORigin'
      },
      selectable: {
        display: '可選中(S)',
        local: '可選中',
        global: 'Selectable'
      },
      properties: {
        display: '性質(P)',
        local: '性質',
        global: 'Properties'
      }
    }
  },
  shademode: {
    enterOption: '輸入選項',
    keywords: {
      wireframe2d: {
        display: '二維線框(2)',
        local: '二維線框',
        global: '2Dwireframe'
      },
      wireframe3d: {
        display: '三維線框(3)',
        local: '三維線框',
        global: '3Dwireframe'
      },
      gouraud: {
        display: '體著色(G)',
        local: '體著色',
        global: 'Gouraud'
      }
    }
  },
  vscurrent: {
    enterOption: '輸入選項',
    keywords: {
      wireframe2d: {
        display: '二維線框(2)',
        local: '二維線框',
        global: '2dwireframe'
      },
      wireframe: {
        display: '線框(W)',
        local: '線框',
        global: 'Wireframe'
      },
      realistic: {
        display: '真實(R)',
        local: '真實',
        global: 'Realistic'
      }
    }
  },
  group: {
    selectOrOption: '選擇物件或',
    createOrOption: '建立編組或',
    selectObjects: '選擇編組物件',
    enterName: '輸入編組名稱',
    enterDescription: '輸入編組說明',
    invalidName: '無效的編組名稱',
    nameExists: '編組名稱已存在',
    created: '已建立編組 {name}',
    keywords: {
      name: {
        display: '名稱(N)',
        local: '名稱',
        global: 'Name'
      },
      description: {
        display: '說明(D)',
        local: '說明',
        global: 'Description'
      }
    }
  },
  ungroup: {
    selectOrOption: '選擇編組或',
    selectGroup: '選擇編組',
    enterName: '輸入編組名稱',
    notFound: '未找到編組',
    notInGroup: '物件不是編組成員',
    multiGroup: '物件屬於多個編組 [{name}]',
    exploded: '已分解編組 {name}',
    explodedCount: '已分解 {count} 個編組',
    keywords: {
      name: {
        display: '名稱(N)',
        local: '名稱',
        global: 'Name'
      },
      all: {
        display: '全部(A)',
        local: '全部',
        global: 'All'
      },
      accept: {
        display: '接受(A)',
        local: '接受',
        global: 'Accept'
      },
      next: {
        display: '下一個(N)',
        local: '下一個',
        global: 'Next'
      }
    }
  },
  groupedit: {
    selectGroup: '選擇一個編組',
    enterName: '輸入編組名稱',
    notFound: '未找到編組',
    multiGroup: '物件屬於多個編組 [{name}]',
    action: '為編組 {name} 輸入選項',
    selectToAdd: '選擇要新增到編組的物件',
    selectToRemove: '選擇要從編組中刪除的物件',
    newName: '輸入新的編組名稱',
    keywords: {
      add: {
        display: '新增物件(A)',
        local: '新增',
        global: 'Add'
      },
      remove: {
        display: '刪除物件(R)',
        local: '刪除',
        global: 'Remove'
      },
      rename: {
        display: '重命名(N)',
        local: '重命名',
        global: 'Rename'
      },
      accept: {
        display: '接受(A)',
        local: '接受',
        global: 'Accept'
      },
      next: {
        display: '下一個(N)',
        local: '下一個',
        global: 'Next'
      }
    }
  },
  dashgroup: {
    option: '輸入選項',
    empty: '未定義編組',
    listEntry: '{name}  {description}  [{selectable}]  ({count})',
    yes: '是',
    no: '否',
    enterNameOrBlank: '輸入編組名稱，或按 Enter 建立未命名編組',
    enterGroupName: '輸入編組名稱',
    selectableSet: '編組 {name} 可選擇 = {value}',
    orderOption: '輸入重排選項',
    fromPosition: '輸入要重排物件的位置編號（從 0 開始）',
    toPosition: '輸入物件的新位置編號（從 0 開始）',
    keywords: {
      list: {
        display: '?(?)',
        local: '?',
        global: '?'
      },
      create: {
        display: '建立(C)',
        local: '建立',
        global: 'Create'
      },
      add: {
        display: '新增(A)',
        local: '新增',
        global: 'Add'
      },
      remove: {
        display: '刪除(R)',
        local: '刪除',
        global: 'Remove'
      },
      explode: {
        display: '分解(X)',
        local: '分解',
        global: 'Explode'
      },
      rename: {
        display: '重命名(N)',
        local: '重命名',
        global: 'Rename'
      },
      selectable: {
        display: '可選擇(S)',
        local: '可選擇',
        global: 'Selectable'
      },
      order: {
        display: '重排(O)',
        local: '重排',
        global: 'Order'
      },
      reverse: {
        display: '反向(R)',
        local: '反向',
        global: 'Reverse'
      },
      position: {
        display: '位置(P)',
        local: '位置',
        global: 'Position'
      }
    }
  },
  pdfimport: {
    pageNumber: '輸入頁碼 (1-{count})',
    insertionPoint: '指定插入點（比例 {scale}，模式 {mode}，文字 {text}）或',
    modePrompt: '選擇匯入方式',
    modeRecover: '復原圖面',
    modeVisual: '保留 PDF 視覺效果',
    scaleFactor: '輸入比例因子',
    textPrompt: '選擇打散文字識別方式',
    textOff: '關閉',
    textLocal: '本機字形詞典',
    textOcr: 'OCR 服務',
    keywords: {
      scale: {
        display: '比例(S)',
        local: '比例',
        global: 'Scale'
      },
      mode: {
        display: '模式(M)',
        local: '模式',
        global: 'Mode'
      },
      text: {
        display: '文字(T)',
        local: '文字',
        global: 'Text'
      },
      recover: {
        display: '復原(R)',
        local: '復原',
        global: 'Recover'
      },
      visual: {
        display: '視覺(V)',
        local: '視覺',
        global: 'Visual'
      },
      off: {
        display: '關閉(O)',
        local: '關閉',
        global: 'Off'
      },
      local: {
        display: '本機(L)',
        local: '本機',
        global: 'Local'
      },
      ocr: {
        display: '識別(C)',
        local: '識別',
        global: 'Ocr'
      }
    },
    pickInsertionPoint: '指定插入點',
    dialog: {
      title: '輸入 PDF',
      close: '關閉',
      fileName: '檔案名稱:',
      browse: '瀏覽...',
      pagesGroup: '要輸入的頁面',
      page: '頁面:',
      total: '總計: {count}',
      singleView: '顯示頁面預覽',
      gridView: '顯示頁面縮略圖',
      pageLabel: '第 {page} 頁',
      pageSize:
        '頁面大小: {width} × {height} 毫米（{widthIn} × {heightIn} 英寸）',
      previewError: '無法預覽',
      positionGroup: '位置',
      onScreen: '在螢幕上指定插入點',
      x: 'X:',
      y: 'Y:',
      scale: '比例:',
      modeGroup: '輸入方式',
      modeRecover: '復原圖面',
      recoverHint: '重建圓、圓弧、曲線、文字、填充線和圖塊',
      modeVisual: '保留 PDF 視覺效果',
      visualHint: '按 PDF 中的原樣輸入路徑和文字',
      recognizeDimensions: '識別標註',
      recognizeDimensionsHint: '將分解的標註還原為標註物件',
      recognizeExplodedText: '識別打散文字',
      recognizeExplodedTextHint:
        '將 SHX / 輪廓筆畫文字還原為文字物件（本機詞典或可用的 OCR 提供方）',
      recognizeExplodedTextOff: '關閉',
      recognizeExplodedTextLocal: '本機字形詞典',
      recognizeExplodedTextOcr: 'OCR',
      ok: '確定',
      cancel: '取消'
    }
  },
  pdfdim: {
    cancelled: '已取消識別標註，未做任何更改。',
    noDimensions:
      '所選範圍內沒有找到標註（需要箭頭或斜線標記、尺寸線和數值文字）。',
    summary:
      '已轉換 {count} 個標註；標註樣式 {style} 的測量比例因子為 {scale}。',
    panel: {
      title: '識別標註',
      style: '標註樣式',
      dimStyle: '樣式',
      newStyle: '新增標註樣式…',
      newStyleName: '新標註樣式的名稱',
      createStyle: '建立',
      nameEmpty: '請輸入名稱。',
      nameInvalid: '名稱包含不允許的字元。',
      nameExists: '已存在同名的標註樣式。',
      scale: '圖面比例',
      stylePreview: '所選標註樣式的預覽（已套用識別到的尺寸）',
      dimensions: '標註',
      selectHint: '選擇一個標註可縮放到該處；應用前可修改文字。',
      empty: '所選範圍內沒有找到標註。',
      include: '轉換此標註',
      kindLinear: '線性',
      kindRadius: '半徑',
      kindDiameter: '直徑',
      kindAngular: '角度',
      kindAligned: '對齊',
      kindArcLength: '弧長',
      kindOrdinate: '座標',
      textTip: '標註文字（替代）',
      measured: '測量值 {value}',
      hideStrokes: '隱藏原始線條',
      ready: '{ready}/{count} 個標註就緒',
      cancel: '取消',
      apply: '應用'
    }
  },
  pdfhatch: {
    cancelled: '已取消識別填充線，未做任何更改。',
    pickPoint: '在要填充線的區域內拾取一點',
    panel: {
      title: '識別填充線',
      hatches: '圖案填充',
      addArea: '新增區域',
      addAreaTip:
        '在識別遺漏的區域內拾取一點，將為其中的線條匹配最合適的圖案。',
      picking: '請在圖形中拾取區域內部的一點…',
      noBoundary: '該點周圍沒有找到封閉區域。',
      noStrokes: '該區域內沒有找到規則的圖案。',
      empty: '未找到圖案填充。可使用“新增區域”拾取。',
      include: '轉換此圖案填充',
      addedTag: '新增',
      entities: '{count} 個物件',
      selectHint: '選擇一個圖案填充以修改其圖案、比例或角度。',
      ownGroup: '測量 / 使用者定義',
      libraryGroup: '預定義',
      pattern: '圖案',
      scale: '比例',
      spacing: '間距',
      angle: '角度',
      autoFit: '自動擬合',
      autoFitTip: '根據線條重新測量此圖案的比例、角度和原點。',
      match: '圖案落在線條上：{precision} · 線條被重繪：{recall}',
      noEntities: '此圖案不能完整重繪任何物件，不會替換任何內容。',
      guessed: '線條中沒有此圖案的特徵，比例和角度為估計值。',
      poorMatch: '匹配度低：填充線未能重繪的線條將被保留。',
      userSingle: '使用者定義',
      userDouble: '使用者定義（雙向）',
      measured: '測量的圖案',
      hideStrokes: '隱藏原始線條',
      ready: '{ready}/{count} 個圖案填充就緒',
      cancel: '取消',
      apply: '應用'
    },
    noHatches:
      '所選範圍內沒有找到圖案填充（需要規則排列的平行線段及其邊界線）。',
    summary:
      '已轉換 {count} 個圖案填充（{patterns}），替換了 {strokes} 個物件。'
  },
  block: {
    blockName: '輸入圖塊名或 [?]:',
    redefine: '圖塊“{name}”已存在。是否重定義？',
    basePoint: '指定插入基準點:',
    annotative: '是否建立注釋性圖塊？',
    mode: '輸入物件轉換模式',
    noObjects: '未選擇物件。',
    nameEmpty: '請輸入圖塊名。',
    nameInvalid: '“{name}”不是有效的圖塊名。',
    nameXref: '無法重定義外部參考“{name}”。',
    circularRef: '圖塊不能包含對自身的參照（“{name}”）。',
    listEmpty: '未定義命名圖塊。',
    listSummary:
      '使用者圖塊: {user}  外部參考: {xrefs}  依賴圖塊: {dependent}  未命名圖塊: {unnamed}',
    keywords: {
      yes: {
        display: '是(Y)',
        local: '是',
        global: 'Yes'
      },
      no: {
        display: '否(N)',
        local: '否',
        global: 'No'
      },
      convert: {
        display: '轉換為圖塊(C)',
        local: '轉換',
        global: 'Convert'
      },
      retain: {
        display: '保留(R)',
        local: '保留',
        global: 'Retain'
      },
      delete: {
        display: '刪除(D)',
        local: '刪除',
        global: 'Delete'
      }
    }
  },
  bsearch: {
    unsupported:
      '所選物件均無法匹配（支援直線、圓弧、圓、聚合線、橢圓、雲形線、文字、多行文字和圖塊參考）。',
    skipped: '{count} 個所選物件無法匹配，已忽略。',
    found: '找到 {count} 個匹配實例，將轉換 {included} 個。請選擇',
    noMatches: '未找到其他實例。',
    reviewOne: '實例 {index}/{count}（{state}）',
    included: '已包含',
    excluded: '已排除',
    options:
      '旋轉 {rotation}，鏡射 {mirror}，比例 {scale}，相同圖層 {layer}，現有圖塊 {blocks}，文字變化 {text}。切換',
    on: '開',
    off: '關',
    target: '轉換為',
    name: '輸入新圖塊名',
    nameExists: '名為“{name}”的圖塊已存在。',
    nameInvalid: '“{name}”不是有效的圖塊名。',
    basePoint: '指定插入點',
    attributeTag: '輸入文字“{text}”的屬性標記',
    existingName: '輸入現有圖塊名',
    blockNotFound: '未找到圖塊“{name}”。',
    rotation: '指定圖塊的旋轉角度',
    scale: '指定圖塊的比例因子',
    scope: '同時轉換找到的 {count} 個實例，還是僅轉換源物件？',
    summary: '已轉換為圖塊“{name}”：{count} 個參照。',
    keywords: {
      convert: {
        display: '轉換(C)',
        local: '轉換',
        global: 'Convert'
      },
      review: {
        display: '查看(R)',
        local: '查看',
        global: 'Review'
      },
      options: {
        display: '選項(O)',
        local: '選項',
        global: 'Options'
      },
      exit: {
        display: '結束(X)',
        local: '結束',
        global: 'eXit'
      },
      include: {
        display: '包含(I)',
        local: '包含',
        global: 'Include'
      },
      exclude: {
        display: '排除(E)',
        local: '排除',
        global: 'Exclude'
      },
      next: {
        display: '下一個(N)',
        local: '下一個',
        global: 'Next'
      },
      previous: {
        display: '上一個(P)',
        local: '上一個',
        global: 'Previous'
      },
      done: {
        display: '完成(D)',
        local: '完成',
        global: 'Done'
      },
      rotation: {
        display: '旋轉(R)',
        local: '旋轉',
        global: 'Rotation'
      },
      mirror: {
        display: '鏡射(M)',
        local: '鏡射',
        global: 'Mirror'
      },
      scale: {
        display: '比例(S)',
        local: '比例',
        global: 'Scale'
      },
      layer: {
        display: '圖層(L)',
        local: '圖層',
        global: 'Layer'
      },
      blocks: {
        display: '圖塊(B)',
        local: '圖塊',
        global: 'Blocks'
      },
      text: {
        display: '文字(T)',
        local: '文字',
        global: 'Text'
      },
      new: {
        display: '新增(N)',
        local: '新增',
        global: 'New'
      },
      existing: {
        display: '現有(E)',
        local: '現有',
        global: 'Existing'
      },
      instances: {
        display: '實例(I)',
        local: '實例',
        global: 'Instances'
      },
      source: {
        display: '源物件(S)',
        local: '源物件',
        global: 'Source'
      }
    }
  },
  pdftext: {
    panel: {
      title: '識別文字',
      shxGroup: 'SHX 文字（線條字型）',
      meshGroup: 'TrueType 文字（輪廓字型）',
      style: '文字樣式',
      newStyle: '新增文字樣式…',
      newTag: '新增',
      newStyleName: '新文字樣式名',
      create: '建立',
      cancel: '取消',
      apply: '應用',
      nameError: {
        empty: '請輸入名稱。',
        invalid: '名稱包含不允許的字元。',
        exists: '已存在同名的文字樣式。'
      },
      font: '字型',
      bigFont: '大字型',
      noBigFont: '（無）',
      shxFonts: 'SHX 字型',
      ttfFonts: 'TrueType 字型',
      fontsUsed: '使用：{fonts}',
      fontMissing: '字型“{font}”不可用，將以“{fallback}”顯示。',
      fontNotShx: '這是 TrueType 字型：文字外觀不會像 SHX 線條文字。',
      fontNotTtf: '這是 SHX 字型：文字外觀不會像 TrueType 輪廓文字。',
      styleChanges:
        '將修改文字樣式“{style}”的字型：已使用該樣式的文字也會改變。',
      heightScale: '高度比例',
      widthFactor: '寬度因子',
      autoWidth: '適配原寬度',
      lines: '文字行',
      include: '轉換此行',
      textPlaceholder: '輸入文字，留空則跳過',
      switchKind: '在 SHX 和 TrueType 文字之間切換',
      kind: {
        shx: 'SHX',
        mesh: 'TrueType'
      },
      source: {
        dictionary: '已學習',
        ocr: 'OCR',
        typed: '已編輯',
        unread: '未識別'
      },
      hideStrokes: '隱藏原始線條',
      ready: '{ready}/{count} 行就緒',
      merge: '合併為多行文字',
      mergeTip: '將選中的行合併為一個多行文字（MTEXT）',
      split: '拆分',
      splitTip: '將選中的合併文字拆分回原來的行',
      mergeAdjacent: '合併相鄰字元',
      mergeAdjacentTip: '把同一基線上相鄰的字元和詞合併為多行文字',
      mergedCount: '已合併為 {count} 個多行文字。',
      selectHint: 'Ctrl+按一下或 Shift+按一下可選擇多行。',
      mtextTag: '多行文字'
    },
    cancelled: '已取消識別文字，未做任何更改。',
    ocrNotConfigured:
      '文字識別（OCR）未啟用：尚未配置支援圖片的 AI 模型。執行 LLMSETTINGS 進行配置。',
    recognizing: '正在識別 {count} 行文字…',
    ocrFailed:
      '文字識別（OCR）失敗：{message}。請手動輸入文字，或執行 LLMSETTINGS 檢查 AI 模型設定。',
    noCandidates: '所選物件中沒有找到類似文字的筆畫。',
    summary:
      '已轉換 {converted} 行文字，其中 {automatic} 行自動識別；跳過 {skipped} 行。'
  },
  pdfscale: {
    firstPoint: '指定已知距離的第一點',
    secondPoint: '指定第二點',
    realLength: '輸入實際長度（測量值 {measured}）',
    realLengthFromDimensions:
      '輸入實際長度（測量值 {measured}；標註文字顯示比例為 1:{scale}）',
    zeroDistance: '兩點重合。',
    applied: '已按比例 {factor} 縮放 {count} 個物件。'
  },
  txt2mtxt: {
    needTwo: '請至少選擇兩個單行文字或多行文字進行合併。',
    mergeFailed: '無法合併所選文字。',
    eraseFailed: '無法刪除全部源文字，合併已取消。'
  },
  refedit: {
    noBlockReference: '未選擇圖塊或外部參考。',
    alreadyActive: '參照編輯會話已處於活動狀態。',
    minsert: '無法在位編輯多重插入 (MINSERT) 圖塊。',
    xrefUnsupported: '不支援在位編輯外部參考“{name}”。',
    reserved: '無法編輯保留或匿名圖塊“{name}”。',
    missing: '未找到圖塊“{name}”。',
    enterFailed: '無法啟動參照編輯會話。',
    started: '正在編輯參考“{name}”。完成後請使用 REFCLOSE。',
    nestingLevel: '選擇嵌套級別',
    nestingCurrent: '目前參照：{name}',
    displayAttdef: '是否顯示要編輯的屬性定義？',
    selectionMethod: '輸入物件選擇方式',
    selectNested: '選擇嵌套物件',
    nestedNone: '未從參照中選擇嵌套物件。',
    keywords: {
      ok: { display: '確定', local: '確定', global: 'OK' },
      next: { display: '下一個(N)', local: '下一個', global: 'Next' },
      all: { display: '全部(A)', local: '全部', global: 'All' },
      nested: { display: '嵌套(N)', local: '嵌套', global: 'Nested' },
      yes: { display: '是(Y)', local: '是', global: 'Yes' },
      no: { display: '否(N)', local: '否', global: 'No' }
    }
  },
  refclose: {
    notActive: '沒有活動的參照編輯會話。',
    prompt: '輸入選項以儲存或放棄參照更改',
    saved: '已儲存對參照“{name}”的更改。',
    discarded: '已放棄對參照“{name}”的更改。',
    circularRef: '圖塊不能包含對自身的參照（“{name}”）。更改未儲存。',
    missing: '未找到圖塊“{name}”。參照編輯會話已結束。',
    wrongDatabase: '參照編輯會話屬於其他圖形，無法在此儲存。',
    keywords: {
      save: { display: '儲存(S)', local: '儲存', global: 'Save' },
      discard: { display: '放棄(D)', local: '放棄', global: 'Discard' }
    }
  },
  refset: {
    notActive: '沒有活動的參照編輯會話。',
    prompt: '輸入選項以將物件移入或移出工作集',
    selectAdd: '選擇要新增到工作集的物件',
    selectRemove: '選擇要從工作集移除的物件',
    added: '已將 {count} 個物件新增到工作集。',
    removed: '已從工作集移除 {count} 個物件。',
    keywords: {
      add: { display: '新增(A)', local: '新增', global: 'Add' },
      remove: { display: '移除(R)', local: '移除', global: 'Remove' }
    }
  },
  bedit: {
    blockName: '輸入圖塊名或 [?]：',
    alreadyActive: '圖塊編輯器已開啟。',
    opened: '正在圖塊編輯器中編輯圖塊“{name}”。',
    listEmpty: '未找到使用者圖塊定義。',
    listSummary:
      '已定義的圖塊：{user} 個使用者圖塊，{xrefs} 個外部參考，{dependent} 個依賴圖塊，{unnamed} 個未命名圖塊',
    error: {
      active: '圖塊編輯器已開啟。',
      missing: '未找到圖塊“{name}”。',
      xref: '無法在圖塊編輯器中編輯外部參考“{name}”。',
      reserved: '無法編輯保留或匿名圖塊“{name}”。',
      invalid: '無效的圖塊名“{name}”。',
      empty: '圖塊名不能為空。',
      locked: '圖塊編輯器已鎖定 (BLOCKEDITLOCK)。',
      refedit: '使用 BEDIT 之前請先關閉在位參照編輯會話。'
    }
  },
  bsave: {
    notActive: '圖塊編輯器未啟用。',
    saved: '已儲存圖塊定義“{name}”。',
    error: {
      inactive: '圖塊編輯器未啟用。',
      missing: '未找到圖塊定義。',
      wrongDatabase: '圖塊編輯器會話屬於其他圖形。',
      locked: '圖塊編輯器已鎖定 (BLOCKEDITLOCK)。',
      refedit: '參照編輯會話處於活動狀態。'
    }
  },
  bsaveas: {
    notActive: '圖塊編輯器未啟用。',
    blockName: '輸入新圖塊名：',
    saved: '已將圖塊定義另存為“{name}”。',
    error: {
      inactive: '圖塊編輯器未啟用。',
      missing: '未找到圖塊定義。',
      wrongDatabase: '圖塊編輯器會話屬於其他圖形。',
      xref: '不能使用外部參考名稱“{name}”。',
      reserved: '不能使用保留或匿名名稱“{name}”。',
      invalid: '無效的圖塊名“{name}”。',
      empty: '圖塊名不能為空。',
      exists: '已存在名為“{name}”的圖塊。'
    }
  },
  bclose: {
    notActive: '圖塊編輯器未啟用。',
    prompt: '是否儲存對圖塊定義的更改？',
    closed: '已關閉圖塊“{name}”的圖塊編輯器。',
    saved: '已儲存對圖塊“{name}”的更改並關閉圖塊編輯器。',
    discarded: '已放棄對圖塊“{name}”的更改並關閉圖塊編輯器。',
    error: {
      inactive: '圖塊編輯器未啟用。',
      missing: '未找到圖塊定義。',
      wrongDatabase: '圖塊編輯器會話屬於其他圖形。'
    },
    keywords: {
      save: { display: '儲存(S)', local: '儲存', global: 'Save' },
      discard: { display: '放棄(D)', local: '放棄', global: 'Discard' }
    }
  }
}

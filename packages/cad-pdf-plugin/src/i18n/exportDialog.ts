import type { AcApLocale } from '@mlightcad/cad-simple-viewer'

/** Dialog copy for the pdf export dialog, one record per locale. */
export const pdfExportDialogCopy: Record<AcApLocale, Record<string, string>> = {
  en: {
    title: 'Export to PDF',
    modelSpaceSection: 'Model space',
    modelSpaceDisplay: 'Display',
    modelSpaceDisplayHint: 'Export what is currently shown in the viewport',
    modelSpaceExtents: 'Extents',
    modelSpaceExtentsHint:
      'Export the extents of all objects in the current space',
    modelSpaceSmart: 'Smart',
    modelSpaceSmartHint:
      'Model space only: export the primary drawing area, ignoring far outliers',
    paperSpaceSection: 'Paper space',
    exportLayouts: 'Export layouts',
    exportLayoutsHint:
      'Add each paper-space layout as a PDF page using its plot settings (AutoCAD Layout)',
    exportEmptyLayouts: 'Export empty layouts',
    exportEmptyLayoutsHint:
      'Include paper-space layouts that have no drawing content as blank PDF pages',
    textModeSection: 'Text',
    textMode: 'Text rendering',
    textModeText: 'Text objects',
    textModeTextHint:
      'Keep text selectable/searchable and shrink the file (SHX text stays vector)',
    textModeVector: 'Vector outlines',
    textModeVectorHint:
      'Convert text to lines and fills, matching the screen, but the file is larger',
    colorModeSection: 'Color',
    colorModeColor: 'Color',
    colorModeColorHint: 'Keep the drawing colors as shown on screen',
    colorModeMonochrome: 'Monochrome',
    colorModeMonochromeHint:
      'White paper with black lines and text; filled areas print in grey',
    yes: 'Yes',
    no: 'No'
  },
  zh: {
    title: '匯出為 PDF',
    modelSpaceSection: '模型空間',
    modelSpaceDisplay: '顯示',
    modelSpaceDisplayHint: '匯出目前視埠中顯示的內容',
    modelSpaceExtents: '範圍',
    modelSpaceExtentsHint: '匯出目前空間中所有物件的範圍',
    modelSpaceSmart: '智能',
    modelSpaceSmartHint: '僅作用於模型空間：篩選離群幾何，匯出主要圖形區域',
    paperSpaceSection: '圖紙空間',
    exportLayouts: '匯出配置',
    exportLayoutsHint:
      '按各配置的列印設定（AutoCAD 配置出圖）將圖紙空間匯出為額外 PDF 頁面',
    exportEmptyLayouts: '匯出空配置',
    exportEmptyLayoutsHint:
      '將沒有任何圖形內容的圖紙空間配置匯出為空白 PDF 頁面',
    textModeSection: '文字',
    textMode: '文字渲染方式',
    textModeText: '文字物件',
    textModeTextHint:
      '文字保留為可選中/可搜尋的文字物件，檔案顯著減小（SHX 文字仍按矢量輸出）',
    textModeVector: '矢量輪廓',
    textModeVectorHint: '文字轉換為線條和填充線，與螢幕顯示一致，但檔案較大',
    colorModeSection: '顏色',
    colorModeColor: '彩色',
    colorModeColorHint: '保留圖面中的圖元顏色',
    colorModeMonochrome: '黑白',
    colorModeMonochromeHint:
      '白色底紙，線條和文字為黑色，填充線區域為灰色，適合列印',
    yes: '是',
    no: '否'
  },
  ja: {
    title: 'PDF に書き出し',
    modelSpaceSection: 'モデル空間',
    modelSpaceDisplay: '表示',
    modelSpaceDisplayHint: 'ビューポートに現在表示されている内容を書き出します',
    modelSpaceExtents: 'オブジェクト範囲',
    modelSpaceExtentsHint:
      '現在の空間にあるすべてのオブジェクトの範囲を書き出します',
    modelSpaceSmart: 'スマート',
    modelSpaceSmartHint:
      'モデル空間のみ: 離れた外れ値を除外し、主要な作図範囲を書き出します',
    paperSpaceSection: 'ペーパー空間',
    exportLayouts: 'レイアウトを書き出す',
    exportLayoutsHint:
      '各レイアウトの印刷設定（AutoCAD のレイアウト印刷）でペーパー空間を追加の PDF ページとして含めます',
    exportEmptyLayouts: '空のレイアウトを書き出す',
    exportEmptyLayoutsHint:
      '図形のないペーパー空間レイアウトを空白の PDF ページとして含めます',
    textModeSection: '文字',
    textMode: '文字の描画',
    textModeText: '文字オブジェクト',
    textModeTextHint:
      '文字を選択・検索可能なまま保持し、ファイルを小さくします (SHX 文字はベクトルのまま)',
    textModeVector: 'ベクトル輪郭',
    textModeVectorHint:
      '文字を線と塗り潰しに変換して画面表示と一致させますが、ファイルが大きくなります',
    colorModeSection: '色',
    colorModeColor: 'カラー',
    colorModeColorHint: '画面に表示されている図面の色を保持します',
    colorModeMonochrome: 'モノクロ',
    colorModeMonochromeHint:
      '白い用紙に黒い線と文字。塗り潰し領域はグレーで印刷されます',
    yes: 'はい',
    no: 'いいえ'
  },
  ko: {
    title: 'PDF로 내보내기',
    modelSpaceSection: '모형 공간',
    modelSpaceDisplay: '화면표시',
    modelSpaceDisplayHint: '현재 뷰포트에 표시된 내용 내보내기',
    modelSpaceExtents: '범위',
    modelSpaceExtentsHint: '현재 공간에 있는 모든 객체의 범위 내보내기',
    modelSpaceSmart: '스마트',
    modelSpaceSmartHint:
      '모형 공간 전용: 멀리 떨어진 이상 기하를 제외하고 주요 도면 영역 내보내기',
    paperSpaceSection: '도면 공간',
    exportLayouts: '배치 내보내기',
    exportLayoutsHint:
      '각 배치의 플롯 설정(AutoCAD 배치 플롯)으로 도면 공간을 추가 PDF 페이지로 포함',
    exportEmptyLayouts: '빈 배치 내보내기',
    exportEmptyLayoutsHint:
      '도면 내용이 없는 도면 공간 배치를 빈 PDF 페이지로 포함',
    textModeSection: '문자',
    textMode: '문자 렌더링',
    textModeText: '문자 객체',
    textModeTextHint:
      '문자를 선택/검색 가능하게 유지하고 파일 크기를 줄입니다(SHX 문자는 벡터로 유지)',
    textModeVector: '벡터 윤곽선',
    textModeVectorHint:
      '문자를 선과 채우기로 변환하여 화면과 일치시키지만 파일이 커집니다',
    colorModeSection: '색상',
    colorModeColor: '색상',
    colorModeColorHint: '화면에 표시된 도면 색상 유지',
    colorModeMonochrome: '단색',
    colorModeMonochromeHint:
      '흰색 용지에 검은색 선과 문자로 출력하며 채워진 영역은 회색으로 출력합니다',
    yes: '예',
    no: '아니요'
  },
  tr: {
    title: 'PDF\'e Dışa Aktar',
    modelSpaceSection: 'Model alanı',
    modelSpaceDisplay: 'Görüntü',
    modelSpaceDisplayHint:
      'Görünüm alanında şu an gösterilen içeriği dışa aktar',
    modelSpaceExtents: 'Kapsam',
    modelSpaceExtentsHint:
      'Geçerli alandaki tüm nesnelerin kapsamını dışa aktar',
    modelSpaceSmart: 'Akıllı',
    modelSpaceSmartHint:
      'Yalnızca model alanı: uzak aykırı geometriyi yok sayarak ana çizim alanını dışa aktar',
    paperSpaceSection: 'Kağıt alanı',
    exportLayouts: 'Yerleşimleri dışa aktar',
    exportLayoutsHint:
      'Her yerleşimin çizdirme ayarlarıyla (AutoCAD Yerleşim çizdirme) kağıt alanını ek PDF sayfaları olarak dahil et',
    exportEmptyLayouts: 'Boş yerleşimleri dışa aktar',
    exportEmptyLayoutsHint:
      'Çizim içeriği olmayan kağıt alanı yerleşimlerini boş PDF sayfaları olarak dahil et',
    textModeSection: 'Metin',
    textMode: 'Metin işleme',
    textModeText: 'Metin nesneleri',
    textModeTextHint:
      'Metni seçilebilir/aranabilir tutar ve dosyayı küçültür (SHX metin vektör kalır)',
    textModeVector: 'Vektör konturlar',
    textModeVectorHint:
      'Metni çizgi ve dolguya dönüştürür, ekrana uygun, ancak dosya daha büyük',
    colorModeSection: 'Renk',
    colorModeColor: 'Renkli',
    colorModeColorHint: 'Çizim renklerini ekrandaki gibi korur',
    colorModeMonochrome: 'Siyah-beyaz',
    colorModeMonochromeHint:
      'Beyaz kâğıt, siyah çizgi ve metin; dolu alanlar gri basılır',
    yes: 'Evet',
    no: 'Hayır'
  },
  cs: {
    title: 'Exportovat do PDF',
    modelSpaceSection: 'Modelový prostor',
    modelSpaceDisplay: 'Zobrazení',
    modelSpaceDisplayHint: 'Exportovat obsah aktuálně zobrazený ve výřezu',
    modelSpaceExtents: 'Rozsah',
    modelSpaceExtentsHint:
      'Exportovat rozsah všech objektů v aktuálním prostoru',
    modelSpaceSmart: 'Chytrý',
    modelSpaceSmartHint:
      'Pouze modelový prostor: exportovat hlavní oblast výkresu a ignorovat odlehlou geometrii',
    paperSpaceSection: 'Výkresový prostor',
    exportLayouts: 'Exportovat rozvržení',
    exportLayoutsHint:
      'Přidat každé rozvržení výkresového prostoru jako stránku PDF podle jeho nastavení tisku (AutoCAD Layout)',
    exportEmptyLayouts: 'Exportovat prázdná rozvržení',
    exportEmptyLayoutsHint:
      'Zahrnout rozvržení výkresového prostoru bez kreslicího obsahu jako prázdné stránky PDF',
    textModeSection: 'Text',
    textMode: 'Vykreslení textu',
    textModeText: 'Textové objekty',
    textModeTextHint:
      'Text zůstane volitelný/vyhledatelný a soubor se zmenší (SHX text zůstane vektorový)',
    textModeVector: 'Vektorové obrysy',
    textModeVectorHint:
      'Převede text na čáry a výplně podle obrazovky, ale soubor je větší',
    colorModeSection: 'Barvy',
    colorModeColor: 'Barevně',
    colorModeColorHint: 'Zachová barvy výkresu jako na obrazovce',
    colorModeMonochrome: 'Černobíle',
    colorModeMonochromeHint:
      'Bílý papír, čáry a text černě, vyplněné plochy šedě',
    yes: 'Ano',
    no: 'Ne'
  },
  ar: {
    title: 'تصدير إلى PDF',
    modelSpaceSection: 'مساحة النموذج',
    modelSpaceDisplay: 'العرض',
    modelSpaceDisplayHint: 'تصدير المحتوى المعروض حاليًا في نافذة العرض',
    modelSpaceExtents: 'الامتدادات',
    modelSpaceExtentsHint: 'تصدير امتدادات جميع الكائنات في المساحة الحالية',
    modelSpaceSmart: 'ذكي',
    modelSpaceSmartHint:
      'لمساحة النموذج فقط: تصدير منطقة الرسم الرئيسية مع تجاهل الأشكال الهندسية الشاذة البعيدة',
    paperSpaceSection: 'مساحة الورق',
    exportLayouts: 'تصدير المخططات',
    exportLayoutsHint:
      'إضافة كل مخطط مساحة ورق كصفحة PDF باستخدام إعدادات الطباعة لذلك المخطط (تخطيط AutoCAD)',
    exportEmptyLayouts: 'تصدير المخططات الفارغة',
    exportEmptyLayoutsHint:
      'تضمين مخططات مساحة الورق بلا محتوى رسم كصفحات PDF فارغة',
    textModeSection: 'النص',
    textMode: 'عرض النص',
    textModeText: 'كائنات نصية',
    textModeTextHint:
      'يبقي النص قابلاً للتحديد/البحث ويصغر الملف (نص SHX يبقى متجهًا)',
    textModeVector: 'مخططات متجهة',
    textModeVectorHint:
      'يحوّل النص إلى خطوط وتعبئة مطابقة للشاشة، لكن الملف أكبر',
    colorModeSection: 'الألوان',
    colorModeColor: 'ملون',
    colorModeColorHint: 'يحتفظ بألوان الرسم كما تظهر على الشاشة',
    colorModeMonochrome: 'أحادي اللون',
    colorModeMonochromeHint:
      'ورق أبيض مع خطوط ونصوص سوداء؛ تُطبع المساحات المعبأة بالرمادي',
    yes: 'نعم',
    no: 'لا'
  }
}

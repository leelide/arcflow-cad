use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fmt;
use std::time::Instant;

/// Two-dimensional axis-aligned bounding box derived from entity coordinates.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DxfBounds2D {
    pub min_x: f64,
    pub min_y: f64,
    pub max_x: f64,
    pub max_y: f64,
}

impl DxfBounds2D {
    fn include(&mut self, x: f64, y: f64) {
        if !x.is_finite() || !y.is_finite() {
            return;
        }
        // Ignore AutoCAD sentinel coordinates used for uninitialized extents.
        if x.abs() >= 1.0e18 || y.abs() >= 1.0e18 {
            return;
        }
        if x < self.min_x {
            self.min_x = x;
        }
        if y < self.min_y {
            self.min_y = y;
        }
        if x > self.max_x {
            self.max_x = x;
        }
        if y > self.max_y {
            self.max_y = y;
        }
    }

    fn merge(&mut self, other: &DxfBounds2D) {
        self.include(other.min_x, other.min_y);
        self.include(other.max_x, other.max_y);
    }
}

/// Layer metadata extracted from the DXF `LAYER` table.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DxfLayerSummary {
    pub name: String,
    pub color: i32,
    pub frozen: bool,
    pub off: bool,
    pub locked: bool,
}

/// Text style font metadata extracted from the DXF `STYLE` table.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DxfStyleSummary {
    pub name: String,
    pub font_file: String,
    pub bigfont_file: String,
}

/// Fast structural summary produced by scanning an ASCII DXF payload in Rust.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DxfInspectionSummary {
    pub acad_version: Option<String>,
    pub code_page: Option<String>,
    pub insunits: Option<i32>,
    pub layers: Vec<DxfLayerSummary>,
    pub text_styles: Vec<DxfStyleSummary>,
    pub layout_names: Vec<String>,
    pub entity_count: usize,
    pub model_space_entity_count: usize,
    pub paper_space_entity_count: usize,
    pub viewport_count: usize,
    pub entity_counts: BTreeMap<String, usize>,
    pub bounds_2d: Option<DxfBounds2D>,
    pub byte_len: usize,
    pub line_count: usize,
    pub parse_ms: f64,
}

/// Errors returned when input cannot be scanned as an ASCII DXF payload.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum DxfInspectionError {
    EmptyInput,
    BinaryDxfUnsupported,
}

impl fmt::Display for DxfInspectionError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::EmptyInput => write!(f, "DXF payload is empty"),
            Self::BinaryDxfUnsupported => {
                write!(f, "Binary DXF is not supported by fast ASCII scanner")
            }
        }
    }
}

impl std::error::Error for DxfInspectionError {}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum SectionKind {
    None,
    Header,
    Tables,
    Blocks,
    Entities,
    Objects,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum TableKind {
    None,
    Layer,
    Style,
}

#[derive(Default)]
struct PendingLayer {
    name: Option<String>,
    color: i32,
    flags: i32,
}

impl PendingLayer {
    fn finish(self) -> Option<DxfLayerSummary> {
        let name = self.name?;
        Some(DxfLayerSummary {
            name,
            color: self.color.abs(),
            frozen: (self.flags & 1) != 0,
            off: self.color < 0,
            locked: (self.flags & 4) != 0,
        })
    }
}

#[derive(Default)]
struct PendingStyle {
    name: Option<String>,
    font_file: String,
    bigfont_file: String,
}

impl PendingStyle {
    fn finish(self) -> Option<DxfStyleSummary> {
        let name = self.name?;
        Some(DxfStyleSummary {
            name,
            font_file: self.font_file,
            bigfont_file: self.bigfont_file,
        })
    }
}

#[derive(Default)]
struct PendingEntity {
    kind: Option<String>,
    in_paper_space: bool,
    cur_x: Option<f64>,
    cur_sec_x: Option<f64>,
    entity_bounds: Option<DxfBounds2D>,
}

impl PendingEntity {
    fn record_point(&mut self, x: f64, y: f64) {
        if !x.is_finite()
            || !y.is_finite()
            || x.abs() >= 1.0e18
            || y.abs() >= 1.0e18
        {
            return;
        }
        match self.entity_bounds.as_mut() {
            Some(b) => b.include(x, y),
            None => {
                self.entity_bounds = Some(DxfBounds2D {
                    min_x: x,
                    min_y: y,
                    max_x: x,
                    max_y: y,
                });
            }
        }
    }

    fn flush(
        &mut self,
        entity_count: &mut usize,
        model_count: &mut usize,
        paper_count: &mut usize,
        viewport_count: &mut usize,
        entity_counts: &mut BTreeMap<String, usize>,
        bounds: &mut Option<DxfBounds2D>,
    ) {
        let Some(kind) = self.kind.take() else {
            self.in_paper_space = false;
            self.cur_x = None;
            self.cur_sec_x = None;
            self.entity_bounds = None;
            return;
        };
        *entity_count += 1;
        if self.in_paper_space {
            *paper_count += 1;
        } else {
            *model_count += 1;
            if let Some(eb) = self.entity_bounds.take() {
                match bounds.as_mut() {
                    Some(b) => b.merge(&eb),
                    None => *bounds = Some(eb),
                }
            }
        }
        if kind == "VIEWPORT" {
            *viewport_count += 1;
        }
        *entity_counts.entry(kind).or_insert(0) += 1;
        self.in_paper_space = false;
        self.cur_x = None;
        self.cur_sec_x = None;
        self.entity_bounds = None;
    }
}

/// Scans raw ASCII DXF bytes and returns structural metadata, layer/font tables,
/// Model/Paper entity statistics, and 2D spatial bounds.
pub fn inspect_dxf_bytes(bytes: &[u8]) -> Result<DxfInspectionSummary, DxfInspectionError> {
    if bytes.is_empty() {
        return Err(DxfInspectionError::EmptyInput);
    }
    if bytes.starts_with(b"AutoCAD Binary DXF") {
        return Err(DxfInspectionError::BinaryDxfUnsupported);
    }

    let started = Instant::now();
    let mut lines = bytes.split(|&b| b == b'\n');
    let mut line_count = 0usize;

    let mut section = SectionKind::None;
    let mut expecting_section_name = false;
    let mut table = TableKind::None;
    let mut expecting_table_name = false;
    let mut current_header_var: Option<String> = None;

    let mut pending_layer: Option<PendingLayer> = None;
    let mut pending_style: Option<PendingStyle> = None;
    let mut pending_entity = PendingEntity::default();
    let mut in_layout_object = false;

    let mut acad_version: Option<String> = None;
    let mut code_page: Option<String> = None;
    let mut insunits: Option<i32> = None;
    let mut layers: Vec<DxfLayerSummary> = Vec::new();
    let mut text_styles: Vec<DxfStyleSummary> = Vec::new();
    let mut layout_names: Vec<String> = Vec::new();
    let mut entity_count = 0usize;
    let mut model_space_entity_count = 0usize;
    let mut paper_space_entity_count = 0usize;
    let mut viewport_count = 0usize;
    let mut entity_counts: BTreeMap<String, usize> = BTreeMap::new();
    let mut bounds_2d: Option<DxfBounds2D> = None;

    while let Some(code_raw) = lines.next() {
        line_count += 1;
        let Some(val_raw) = lines.next() else {
            break;
        };
        line_count += 1;

        let code_str = decode_trimmed(code_raw);
        let Ok(code) = code_str.parse::<i32>() else {
            continue;
        };
        let value = decode_trimmed_end(val_raw);

        if code == 0 {
            if let Some(layer) = pending_layer.take().and_then(PendingLayer::finish) {
                layers.push(layer);
            }
            if let Some(style) = pending_style.take().and_then(PendingStyle::finish) {
                text_styles.push(style);
            }
            if section == SectionKind::Entities {
                pending_entity.flush(
                    &mut entity_count,
                    &mut model_space_entity_count,
                    &mut paper_space_entity_count,
                    &mut viewport_count,
                    &mut entity_counts,
                    &mut bounds_2d,
                );
            }
            in_layout_object = false;

            if value == "SECTION" {
                expecting_section_name = true;
                continue;
            }
            if value == "ENDSEC" {
                section = SectionKind::None;
                table = TableKind::None;
                current_header_var = None;
                continue;
            }
            if value == "EOF" {
                break;
            }

            match section {
                SectionKind::Tables => {
                    if value == "TABLE" {
                        expecting_table_name = true;
                    } else if value == "ENDTAB" {
                        table = TableKind::None;
                    } else if value == "LAYER" && table == TableKind::Layer {
                        pending_layer = Some(PendingLayer::default());
                    } else if value == "STYLE" && table == TableKind::Style {
                        pending_style = Some(PendingStyle::default());
                    }
                }
                SectionKind::Entities => {
                    pending_entity.kind = Some(value.to_string());
                }
                SectionKind::Objects => {
                    if value == "LAYOUT" {
                        in_layout_object = true;
                    }
                }
                SectionKind::Header | SectionKind::Blocks | SectionKind::None => {}
            }
            continue;
        }

        if expecting_section_name && code == 2 {
            expecting_section_name = false;
            section = match value.as_ref() {
                "HEADER" => SectionKind::Header,
                "TABLES" => SectionKind::Tables,
                "BLOCKS" => SectionKind::Blocks,
                "ENTITIES" => SectionKind::Entities,
                "OBJECTS" => SectionKind::Objects,
                _ => SectionKind::None,
            };
            continue;
        }

        if expecting_table_name && section == SectionKind::Tables && code == 2 {
            expecting_table_name = false;
            table = match value.as_ref() {
                "LAYER" => TableKind::Layer,
                "STYLE" => TableKind::Style,
                _ => TableKind::None,
            };
            continue;
        }

        match section {
            SectionKind::Header => {
                if code == 9 {
                    current_header_var = Some(value.to_string());
                } else if let Some(var) = current_header_var.as_deref() {
                    match (var, code) {
                        ("$ACADVER", 1) => acad_version = Some(value.to_string()),
                        ("$DWGCODEPAGE", 3) => code_page = Some(value.to_string()),
                        ("$INSUNITS", 70) => {
                            if let Ok(parsed) = value.trim().parse::<i32>() {
                                insunits = Some(parsed);
                            }
                        }
                        _ => {}
                    }
                }
            }
            SectionKind::Tables => {
                if let Some(layer) = pending_layer.as_mut() {
                    match code {
                        2 => layer.name = Some(value.to_string()),
                        62 => {
                            if let Ok(c) = value.trim().parse::<i32>() {
                                layer.color = c;
                            }
                        }
                        70 => {
                            if let Ok(f) = value.trim().parse::<i32>() {
                                layer.flags = f;
                            }
                        }
                        _ => {}
                    }
                } else if let Some(style) = pending_style.as_mut() {
                    match code {
                        2 => style.name = Some(value.to_string()),
                        3 => style.font_file = value.to_string(),
                        4 => style.bigfont_file = value.to_string(),
                        _ => {}
                    }
                }
            }
            SectionKind::Entities => match code {
                67 => {
                    pending_entity.in_paper_space = value.trim() == "1";
                }
                10 => {
                    if let Ok(x) = value.trim().parse::<f64>() {
                        pending_entity.cur_x = Some(x);
                    }
                }
                20 => {
                    if let Ok(y) = value.trim().parse::<f64>() {
                        if let Some(x) = pending_entity.cur_x.take() {
                            pending_entity.record_point(x, y);
                        }
                    }
                }
                11 => {
                    if let Ok(x) = value.trim().parse::<f64>() {
                        pending_entity.cur_sec_x = Some(x);
                    }
                }
                21 => {
                    if let Ok(y) = value.trim().parse::<f64>() {
                        if let Some(x) = pending_entity.cur_sec_x.take() {
                            pending_entity.record_point(x, y);
                        }
                    }
                }
                _ => {}
            },
            SectionKind::Objects => {
                if in_layout_object && code == 1 {
                    let name = value.trim();
                    if !name.is_empty() && !layout_names.iter().any(|existing| existing == name) {
                        layout_names.push(name.to_string());
                    }
                }
            }
            SectionKind::Blocks | SectionKind::None => {}
        }
    }

    if let Some(layer) = pending_layer.take().and_then(PendingLayer::finish) {
        layers.push(layer);
    }
    if let Some(style) = pending_style.take().and_then(PendingStyle::finish) {
        text_styles.push(style);
    }
    if section == SectionKind::Entities {
        pending_entity.flush(
            &mut entity_count,
            &mut model_space_entity_count,
            &mut paper_space_entity_count,
            &mut viewport_count,
            &mut entity_counts,
            &mut bounds_2d,
        );
    }

    let elapsed_ms = started.elapsed().as_secs_f64() * 1000.0;

    Ok(DxfInspectionSummary {
        acad_version,
        code_page,
        insunits,
        layers,
        text_styles,
        layout_names,
        entity_count,
        model_space_entity_count,
        paper_space_entity_count,
        viewport_count,
        entity_counts,
        bounds_2d,
        byte_len: bytes.len(),
        line_count,
        parse_ms: elapsed_ms,
    })
}

fn decode_trimmed(raw: &[u8]) -> std::borrow::Cow<'_, str> {
    let trimmed = trim_ascii_cr_whitespace(raw);
    String::from_utf8_lossy(trimmed)
}

fn decode_trimmed_end(raw: &[u8]) -> std::borrow::Cow<'_, str> {
    let end_trimmed = trim_ascii_end_cr(raw);
    String::from_utf8_lossy(end_trimmed)
}

fn trim_ascii_cr_whitespace(mut bytes: &[u8]) -> &[u8] {
    while let Some(&first) = bytes.first() {
        if first.is_ascii_whitespace() {
            bytes = &bytes[1..];
        } else {
            break;
        }
    }
    while let Some(&last) = bytes.last() {
        if last.is_ascii_whitespace() {
            bytes = &bytes[..bytes.len() - 1];
        } else {
            break;
        }
    }
    bytes
}

fn trim_ascii_end_cr(mut bytes: &[u8]) -> &[u8] {
    while let Some(&last) = bytes.last() {
        if last == b'\r' {
            bytes = &bytes[..bytes.len() - 1];
        } else {
            break;
        }
    }
    bytes
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE_DXF: &str = "\
0
SECTION
2
HEADER
9
$ACADVER
1
AC1032
9
$DWGCODEPAGE
3
ANSI_950
9
$INSUNITS
70
4
0
ENDSEC
0
SECTION
2
TABLES
0
TABLE
2
LAYER
0
LAYER
2
WALL
70
4
62
3
0
LAYER
2
HIDDEN_LAYER
70
1
62
-1
0
ENDTAB
0
TABLE
2
STYLE
0
STYLE
2
CJK_STYLE
3
txt.shx
4
chineset.shx
0
ENDTAB
0
ENDSEC
0
SECTION
2
ENTITIES
0
LINE
8
WALL
10
10.0
20
20.0
11
150.0
21
80.0
0
VIEWPORT
67
1
8
0
10
100.0
20
100.0
0
MTEXT
67
1
8
WALL
10
50.0
20
40.0
1
Note
0
ENDSEC
0
SECTION
2
OBJECTS
0
LAYOUT
1
Model
0
LAYOUT
1
A3-FloorPlan
0
ENDSEC
0
EOF
";

    #[test]
    fn inspects_header_tables_entities_and_layouts() {
        let summary = inspect_dxf_bytes(SAMPLE_DXF.as_bytes()).expect("valid sample DXF");
        assert_eq!(summary.acad_version.as_deref(), Some("AC1032"));
        assert_eq!(summary.code_page.as_deref(), Some("ANSI_950"));
        assert_eq!(summary.insunits, Some(4));

        assert_eq!(summary.layers.len(), 2);
        assert_eq!(summary.layers[0].name, "WALL");
        assert!(summary.layers[0].locked);
        assert!(!summary.layers[0].off);
        assert_eq!(summary.layers[1].name, "HIDDEN_LAYER");
        assert!(summary.layers[1].frozen);
        assert!(summary.layers[1].off);

        assert_eq!(summary.text_styles.len(), 1);
        assert_eq!(summary.text_styles[0].name, "CJK_STYLE");
        assert_eq!(summary.text_styles[0].font_file, "txt.shx");
        assert_eq!(summary.text_styles[0].bigfont_file, "chineset.shx");

        assert_eq!(summary.layout_names, vec!["Model", "A3-FloorPlan"]);
        assert_eq!(summary.entity_count, 3);
        assert_eq!(summary.model_space_entity_count, 1);
        assert_eq!(summary.paper_space_entity_count, 2);
        assert_eq!(summary.viewport_count, 1);
        assert_eq!(summary.entity_counts.get("LINE"), Some(&1));
        assert_eq!(summary.entity_counts.get("VIEWPORT"), Some(&1));
        assert_eq!(summary.entity_counts.get("MTEXT"), Some(&1));

        let bounds = summary.bounds_2d.expect("expected 2D bounds");
        assert_eq!(bounds.min_x, 10.0);
        assert_eq!(bounds.min_y, 20.0);
        assert_eq!(bounds.max_x, 150.0);
        assert_eq!(bounds.max_y, 80.0);
    }

    #[test]
    fn rejects_empty_and_binary_dxf() {
        assert_eq!(inspect_dxf_bytes(b""), Err(DxfInspectionError::EmptyInput));
        assert_eq!(
            inspect_dxf_bytes(b"AutoCAD Binary DXF\r\n\x1a\x00"),
            Err(DxfInspectionError::BinaryDxfUnsupported)
        );
    }
}

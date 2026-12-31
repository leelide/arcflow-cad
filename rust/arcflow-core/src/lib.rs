//! ArcFlow CAD Rust core crate.
//!
//! Provides fast native CAD inspection and geometry pre-processing designed
//! to run inside the Tauri 2 native host (desktop/Android) and remain free of
//! OS/UI coupling so core routines can also target WebAssembly in the future.

pub mod dxf_inspector;

pub use dxf_inspector::{
    inspect_dxf_bytes, DxfBounds2D, DxfInspectionError, DxfInspectionSummary,
    DxfLayerSummary, DxfStyleSummary,
};

/// Returns the crate version string for runtime diagnostics.
pub fn core_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}

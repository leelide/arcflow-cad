use arcflow_core::{core_version, inspect_dxf_bytes, DxfInspectionSummary};
use serde::Serialize;
use std::io::Write as _;
use tauri::ipc::{InvokeBody, Request, Response};
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_fs::{FilePath, FsExt, OpenOptions};
use tokio::sync::oneshot;

/// Runtime metadata exposed to the WebView frontend for hybrid feature routing.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ArcFlowRuntimeInfo {
    pub host: &'static str,
    pub platform: &'static str,
    pub arch: &'static str,
    pub core_version: &'static str,
    pub native_fs: bool,
    pub rust_dxf_inspector: bool,
}

/// Metadata returned when a local drawing is selected through the native file picker.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PickedCadFileMeta {
    pub name: String,
    pub uri: String,
}

/// Returns host platform and native capability metadata.
#[tauri::command]
fn arcflow_runtime_info() -> ArcFlowRuntimeInfo {
    ArcFlowRuntimeInfo {
        host: "tauri",
        platform: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        core_version: core_version(),
        native_fs: true,
        rust_dxf_inspector: true,
    }
}

/// Scans a raw binary ASCII DXF buffer (`Uint8Array` / `ArrayBuffer`) in a blocking Rust thread.
#[tauri::command]
async fn arcflow_inspect_dxf_bytes(request: Request<'_>) -> Result<DxfInspectionSummary, String> {
    let raw_bytes = match request.body() {
        InvokeBody::Raw(bytes) => bytes.clone(),
        InvokeBody::Json(_) => {
            return Err("arcflow_inspect_dxf_bytes expects a raw binary payload".to_string())
        }
    };

    tauri::async_runtime::spawn_blocking(move || {
        inspect_dxf_bytes(&raw_bytes).map_err(|err| err.to_string())
    })
    .await
    .map_err(|err| format!("Failed to join DXF inspection task: {err}"))?
}

/// Opens a native file picker (Desktop dialog or Android SAF picker) and returns file metadata.
#[tauri::command]
async fn arcflow_pick_cad_file(app: AppHandle) -> Result<Option<PickedCadFileMeta>, String> {
    let (tx, rx) = oneshot::channel();
    let mut builder = app.dialog().file();

    // Android's SAF document picker greys out `.dxf`/`.dwg` when unknown extension filters are applied.
    #[cfg(not(target_os = "android"))]
    {
        builder = builder
            .set_title("Open CAD Drawing")
            .add_filter("CAD Drawings", &["dxf", "dwg", "svg"]);
    }

    builder.pick_file(move |picked| {
        let _ = tx.send(picked);
    });

    let picked = rx
        .await
        .map_err(|_| "Native file picker channel closed unexpectedly".to_string())?;
    let Some(dialog_path) = picked else {
        return Ok(None);
    };

    let uri = dialog_path.to_string();
    let name = extract_display_name(&uri);
    Ok(Some(PickedCadFileMeta { name, uri }))
}

/// Reads raw CAD file bytes from a native path or Android `content://` URI without JSON overhead.
#[tauri::command]
async fn arcflow_read_cad_file(app: AppHandle, uri: String) -> Result<Response, String> {
    let fs_path: FilePath = uri
        .parse()
        .map_err(|err| format!("Invalid CAD file URI `{uri}`: {err}"))?;

    let bytes = tauri::async_runtime::spawn_blocking(move || app.fs().read(fs_path))
        .await
        .map_err(|err| format!("Failed to join native file read task: {err}"))?
        .map_err(|err| format!("Failed to read `{uri}`: {err}"))?;

    Ok(Response::new(bytes))
}

/// Opens a native save dialog and writes raw CAD bytes (`InvokeBody::Raw`) via Tauri's FS plugin.
#[tauri::command]
async fn arcflow_save_cad_file(
    app: AppHandle,
    request: Request<'_>,
) -> Result<Option<String>, String> {
    let raw_bytes = match request.body() {
        InvokeBody::Raw(bytes) => bytes.clone(),
        InvokeBody::Json(_) => {
            return Err("arcflow_save_cad_file expects a raw binary payload".to_string())
        }
    };

    let encoded_name = request
        .headers()
        .get("X-ArcFlow-Filename")
        .and_then(|val| val.to_str().ok())
        .unwrap_or("drawing.dxf");
    let default_name = percent_decode_lossy(encoded_name);

    let (tx, rx) = oneshot::channel();
    let mut builder = app.dialog().file().set_file_name(&default_name);

    #[cfg(not(target_os = "android"))]
    {
        builder = builder.add_filter("DXF Drawing", &["dxf"]);
    }

    builder.save_file(move |target| {
        let _ = tx.send(target);
    });

    let target = rx
        .await
        .map_err(|_| "Native save dialog channel closed unexpectedly".to_string())?;
    let Some(dialog_path) = target else {
        return Ok(None);
    };

    let uri = dialog_path.to_string();
    let fs_path: FilePath = uri
        .parse()
        .map_err(|err| format!("Invalid save URI `{uri}`: {err}"))?;

    let write_uri = uri.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let mut options = OpenOptions::new();
        options.write(true).create(true).truncate(true);
        let mut file = app
            .fs()
            .open(fs_path, options)
            .map_err(|err| format!("Failed to open `{write_uri}` for writing: {err}"))?;

        file.write_all(&raw_bytes)
            .map_err(|err| format!("Failed to write `{write_uri}`: {err}"))
    })
    .await
    .map_err(|err| format!("Failed to join native file write task: {err}"))??;

    Ok(Some(uri))
}

fn extract_display_name(raw_uri: &str) -> String {
    let decoded = percent_decode_lossy(raw_uri);
    let candidate = decoded
        .rsplit(['/', '\\', ':'])
        .find(|segment| !segment.is_empty())
        .unwrap_or("drawing.dxf");
    candidate.to_string()
}

fn percent_decode_lossy(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let (Some(hi), Some(lo)) = (hex_val(bytes[i + 1]), hex_val(bytes[i + 2])) {
                out.push((hi << 4) | lo);
                i += 3;
                continue;
            }
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn hex_val(byte: u8) -> Option<u8> {
    match byte {
        b'0'..=b'9' => Some(byte - b'0'),
        b'a'..=b'f' => Some(byte - b'a' + 10),
        b'A'..=b'F' => Some(byte - b'A' + 10),
        _ => None,
    }
}

/// Entrypoint shared by Desktop (`main.rs`) and Mobile (`#[tauri::mobile_entry_point]`).
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            arcflow_runtime_info,
            arcflow_inspect_dxf_bytes,
            arcflow_pick_cad_file,
            arcflow_read_cad_file,
            arcflow_save_cad_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running ArcFlow CAD Tauri application");
}

#[cfg(test)]
mod tests {
    use super::extract_display_name;

    #[test]
    fn extracts_filename_from_desktop_and_android_uris() {
        assert_eq!(
            extract_display_name("C:\\Users\\demo\\floor_plan.dxf"),
            "floor_plan.dxf"
        );
        assert_eq!(
            extract_display_name(
                "content://com.android.externalstorage.documents/document/primary%3ADownload%2Fsite%20layout.dxf"
            ),
            "site layout.dxf"
        );
    }
}

use serde::Serialize;
use std::fs;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct FileSystemItem {
    name: String,
    path: String,
    kind: ItemKind,
    size: Option<u64>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
enum ItemKind {
    File,
    Directory,
}

#[tauri::command]
fn read_file_content(path: &str) -> Result<String, String> {
    fs::read_to_string(path).map_err(|error| error.to_string())
}

#[tauri::command]
fn get_items_from_directory(path: &str) -> Result<Vec<FileSystemItem>, String> {
    let entries = fs::read_dir(path).map_err(|error| error.to_string())?;
    let mut items = Vec::new();

    for entry in entries {
        let entry = entry.map_err(|error| error.to_string())?;
        let entry_path = entry.path();
        let file_type = entry.file_type().map_err(|error| error.to_string())?;

        let is_markdown = entry_path
            .extension()
            .is_some_and(|extension| extension.eq_ignore_ascii_case("md"));

        /* Solo incluir carpetas que no empiecen con punto (.) y archivos markdown */
        let should_include = file_type.is_dir()
            && !entry_path.to_string_lossy().into_owned().contains(".")
            || (file_type.is_file() && is_markdown);

        if !should_include {
            continue;
        }

        items.push(FileSystemItem {
            name: entry.file_name().to_string_lossy().into_owned(),
            path: entry_path.to_string_lossy().into_owned(),
            kind: if file_type.is_dir() {
                ItemKind::Directory
            } else {
                ItemKind::File
            },
            size: entry.metadata().ok().map(|metadata| metadata.len()),
        });
    }

    items.sort_by_key(|a| a.name.to_lowercase());
    Ok(items)
}

#[tauri::command]
fn move_file(source_path: &str, destination_directory: &str) -> Result<(), String> {
    Ok(())
}


#[tauri::command]
fn create_file(fileName: &str, path_selected: &str) -> Result<(), String> {
    Ok(())
}

#[tauri::command]
fn update_file_name(new_name: &str, path: &str) -> Result<(), String> {
    Ok(())
}

#[tauri::command]
fn delete_file(path: &str) -> Result<(), String> {
    Ok(())
}

#[tauri::command]
fn reload_vault(path: &str) -> Result<(), String> {
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            get_items_from_directory,
            read_file_content
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

mod files;

use crate::files::{create_file, read_file, save_file};
use tauri_plugin_autostart::MacosLauncher;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent, // Use appropriate MacosLauncher variant
            None, // Replace `None` with `Some(vec!["arg1", "arg2"])` if arguments are needed
        ))
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![read_file, create_file, save_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

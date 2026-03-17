mod files;

use crate::files::{create_file, read_file, save_file};
use tauri::AppHandle; // remove Manager to silence the warning
use tauri::Emitter;
use tauri::Manager;
use tauri_plugin_autostart::MacosLauncher;

fn start_minute_tick(app: AppHandle) {
  std::thread::spawn(move || {
    use std::time::{Duration, SystemTime, UNIX_EPOCH};
    loop {
      let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap();
      let wait = 60 - (now.as_secs() % 60);
      std::thread::sleep(Duration::from_secs(wait));
      let _ = app.emit("time-tick", &()).unwrap(); // works with Emitter imported
      std::thread::sleep(Duration::from_millis(10));
    }
  });
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--autostart"]),
        ))
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![read_file, create_file, save_file])
        .setup(|app| {
            let is_autostart_launch = std::env::args().any(|arg| arg == "--autostart");
            if is_autostart_launch {
                if let Some(main_window) = app.get_webview_window("main") {
                    let _ = main_window.hide();
                    let _ = main_window.set_skip_taskbar(true);
                }
            }

            // start minute-aligned ticker (clone the handle)
            start_minute_tick(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

use std::path::{Path};
use std::{fs};

#[tauri::command]
pub fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_file(dir: String) -> Result<String, String> {
    let base_name = "New Note";
    let ext = ".md";
    let mut count = 0;
    loop {
        let name = if count == 0 {
            format!("{}{}", base_name, ext)
        } else {
            format!("{} ({}){}", base_name, count, ext)
        };
        let full_path = Path::new(&dir).join(&name);
        if !full_path.exists() {
            fs::write(&full_path, "").map_err(|e| e.to_string())?;
            return Ok(full_path.to_string_lossy().to_string());
        }
        count += 1;
    }
}

#[tauri::command]
pub fn save_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| e.to_string())
}
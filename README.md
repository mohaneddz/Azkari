<h1 style="font-family: Arial, sans-serif; font-size: 36px; color: #4A90E2; display: flex; align-items: center; border-bottom: 3px solid #4A90E2; padding-bottom: 5px;">
    <img src="screenshots/Icon.png" alt="Azkari Icon" style="width: 50px; height: 50px; margin-right: 15px;">
    Azkari 🌙
</h1>
A lightweight, highly customizable desktop app that occasionally displays Azkar reminders on your screen based on the time of day. Built for Muslims who want gentle, unobtrusive spiritual reminders throughout the day.

---

## Tech Used 🧑‍💻

![Tauri](https://img.shields.io/badge/Tauri-24C8B1?style=for-the-badge&logo=tauri&logoColor=white)
![SolidJS](https://img.shields.io/badge/SolidJS-2D8CFF?style=for-the-badge&logo=solid&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white)

---

## Core Features ⚡

* ⏰ **Time-Based Azkar Display:**  
    Shows different Azkar depending on prayer times and times of day.

* 🖥️ **Highly Customizable Notifications:**  
    Control location, duration, frequency, and appearance of reminders.

* 💻 **Lightweight & Efficient:**  
    Minimal resource usage, runs smoothly in the system tray.

* 🔄 **Auto Startup & System Tray Integration:**  
    Starts with your system and runs quietly in the background.

* 🔧 **Configurable Settings UI:**  
    Easy-to-use interface to tweak all aspects of Azkar display.

---

## Screenshots 📸

<br>
<img src="screenshots/demo.gif" alt="Demo Azkar Notification" width="70%"/>

**Demo:** A quick demonstration of Azkari in action, showcasing how the app displays Azkar notifications seamlessly based on the configured settings and timings.

<br>
<img src="screenshots/notification.png" alt="Demo Azkar Notification" width="40%"/>

**Notification Popup:** Subtle Azkar displayed on the screen at scheduled times.

<br>

<img src="screenshots/main.png" alt="Home Screen" width="70%"/>

**Home Screen:** The main interface of the app, providing access to key features.

<br>

<img src="screenshots/about.png" alt="About Screen" width="70%"/>

**About Screen:** Provides information about the app's purpose and creation.

<br>

<img src="screenshots/settings.png" alt="Settings Screen" width="70%"/>

**Settings Screen:** Allows customization of timing, display locations, durations, and startup options.

<br>

<img src="screenshots/home.png" alt="Home Screen" width="70%"/>

**Home Screen:** The central hub for navigating the app's features.

---

## Azkar Data 📜

> Azkar are sourced from trusted Islamic references and organized by time of day (morning, evening, post-prayer, etc.)

- Supports multiple categories of Azkar to fit different moments and moods.
- Allows easy update and addition of new Azkar collections.
    - You can directly modify the `src-tauri\data\azkar_massa.json` or `src-tauri\data\azkar_sabah.json`.
    - Original owner of the starter azkar [MuslimKit](https://ahegazy.github.io/muslimKit/json/)

---

## Project Structure

```plaintext
/ (root)
├── README.md               # This file
├── package.json            # Node dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
├── public/                 # Public assets (icon, etc.)
├── screenshots/            # App screenshots and demo GIFs
├── src/                    # SolidJS frontend source
│   ├── App.tsx             # Main app component
│   ├── components/         # UI components (Notification, Settings, etc.)
│   ├── hooks/              # Custom hooks for timer and events
│   ├── utils/              # Utility functions and Azkar data
│   └── main.tsx            # Entry point
└── src-tauri/              # Tauri backend (Rust)
    ├── main.rs             # Rust backend logic (system tray, timers)
    └── Cargo.toml          # Rust dependencies
```
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A dark-themed daily todo list web application inspired by modern macOS design. Features two sections (Today/Backburner) with glassmorphism effects and local data persistence.

## Technology Stack

- **HTML5** - Semantic structure with PWA manifest
- **CSS3** - Dark theme with glassmorphism effects, responsive design
- **Vanilla JavaScript** - ES6 classes, local storage, dynamic DOM manipulation
- **PWA** - Progressive Web App capabilities for app-like experience

## File Structure

```
/To Do App/
├── index.html      # Main application structure
├── style.css       # Dark theme styling with glassmorphism
├── script.js       # Core todo functionality and persistence
├── manifest.json   # PWA manifest for installability
└── CLAUDE.md       # This documentation file
```

## Key Features

- **Dual sections**: Today (priority tasks) and Backburner (future tasks)
- **Inline editing**: Click text to edit tasks directly
- **Time tracking**: Optional time estimates with automatic calculations
- **Local persistence**: Data saved automatically to localStorage
- **Responsive design**: Works on desktop and mobile
- **PWA ready**: Can be installed as standalone app

## Development Commands

No build process required - open `index.html` directly in browser.

## Architecture Notes

- **TodoApp class**: Main application logic with CRUD operations
- **Local Storage**: Auto-saves every 30 seconds + on changes
- **Event handling**: Mix of onclick handlers and addEventListener
- **State management**: In-memory objects synced with localStorage

## Usage

1. Open `index.html` in any modern browser
2. Click "Add new item" to create tasks
3. Click checkbox to mark complete/incomplete
4. Click task text to edit inline
5. Hover over tasks to reveal delete button
6. Install as PWA for menu bar-like access

## Keyboard Shortcuts

- `Cmd/Ctrl + N`: Add new item to Today section
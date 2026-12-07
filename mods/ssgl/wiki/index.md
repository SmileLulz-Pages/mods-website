# **SSGL - Smile's Simple GUI Library**

SSGL (Smile's Simple GUI Library) is a lightweight GUI library for Fabric mods.

It provides a simple way to create Minecraft screens, arrange components, manage values, and display custom images without implementing an entire GUI system yourself.

## Features

- Simple GUI creation and screen management
- Optional game pausing when a GUI is opened
- Horizontal and vertical layouts
- Nested layouts and scroll areas
- Labels, buttons, and ON/OFF toggles
- Enum-based state buttons
- Sliders, text fields, integer fields, and decimal fields
- Image buttons with automatic aspect-ratio preservation
- Support for runtime images through dynamic textures
- Tooltips for individual components
- JSON configuration files for saving selected settings
- Shared values with change listeners
- Automatic sizing for smaller screens

## Requirements

| Requirement | Version              |
| ----------- | -------------------- |
| Minecraft   | 26.2+                |
| Java        | 25+                  |
| Mod Loader  | Fabric               |
| Fabric API  | Not required by SSGL |

## Design

SSGL uses vanilla Minecraft widgets wherever possible and provides a simple API around them.

The library focuses on common GUI components and layouts. Mod developers can use these components directly or combine them to create their own interfaces.

[Source Code](https://codeberg.org/SmileLulz-Mods/SSGL)

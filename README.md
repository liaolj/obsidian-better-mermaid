# Better Mermaid

Better Mermaid is an Obsidian plugin that enhances the viewing experience of Mermaid diagrams. It provides a "Lightbox" mode, allowing you to view diagrams in a full-screen modal with seamless zoom and pan capabilities.

## Features

- **Lightbox Mode**: Click on any Mermaid diagram to view it in a full-screen modal.
- **Zoom & Pan**: Use your mouse wheel to zoom in/out and drag to pan around large diagrams.
- **Dark/Light Mode Support**: Automatically adapts to your Obsidian theme.
- **Configurable**: Toggle the feature on/off and adjust the background opacity.

## Usage

1.  **Install** and **Enable** the plugin.
2.  Open a note containing a Mermaid diagram in **Reading View**.
3.  **Click** on the diagram to open the Lightbox.
4.  **Interact**:
    - **Scroll**: Zoom in/out.
    - **Drag**: Pan the diagram.
    - **Click Background / ESC**: Close the Lightbox.

## Settings

- **Enable Lightbox**: Toggle the click-to-zoom functionality.
- **Backdrop Opacity**: Adjust the darkness of the background overlay (0.0 - 1.0).

## Installation

### From Community Plugins
1.  Open Obsidian Settings > Community Plugins.
2.  Turn off "Safe mode".
3.  Click "Browse" and search for "Better Mermaid".
4.  Click "Install" and then "Enable".

### Manual Installation
1.  Download the latest release from the GitHub Releases page.
2.  Extract the `main.js`, `manifest.json`, and `styles.css` files into your vault's plugin folder: `<VaultFolder>/.obsidian/plugins/better-mermaid/`.
3.  Reload Obsidian and enable the plugin.

## Development

1.  Clone the repository.
2.  Run `npm install`.
3.  Run `npm run dev` to start the development server.

## License

MIT

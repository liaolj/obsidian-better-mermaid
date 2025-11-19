import { App, Modal, Plugin, PluginSettingTab, Setting, MarkdownView } from 'obsidian';
import svgPanZoom from 'svg-pan-zoom';

interface MermaidLightboxSettings {
	enableLightbox: boolean;
	backdropOpacity: number;
}

const DEFAULT_SETTINGS: MermaidLightboxSettings = {
	enableLightbox: true,
	backdropOpacity: 0.8
}

export default class MermaidLightboxPlugin extends Plugin {
	settings: MermaidLightboxSettings;
	observer: MutationObserver;

	async onload() {
		await this.loadSettings();

		this.addSettingTab(new MermaidLightboxSettingTab(this.app, this));

		this.registerObserver();

		// Also process existing diagrams (e.g. if plugin is reloaded)
		this.processExistingDiagrams();
	}

	onunload() {
		if (this.observer) {
			this.observer.disconnect();
		}
		// Remove click listeners
		const diagrams = document.querySelectorAll('.mermaid');
		diagrams.forEach(el => {
			el.removeEventListener('click', this.handleDiagramClick);
			(el as HTMLElement).style.cursor = '';
		});
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	registerObserver() {
		this.observer = new MutationObserver((mutations) => {
			for (const mutation of mutations) {
				if (mutation.type === 'childList') {
					mutation.addedNodes.forEach((node) => {
						if (node instanceof HTMLElement) {
							if (node.classList.contains('mermaid')) {
								this.addClickListener(node);
							} else {
								// Check children
								const diagrams = node.querySelectorAll('.mermaid');
								diagrams.forEach(el => this.addClickListener(el as HTMLElement));
							}
						}
					});
				}
			}
		});

		// Observe the workspace for changes
		this.registerInterval(window.setInterval(() => {
			// Re-attach if needed, or just rely on MutationObserver on app.workspace.containerEl?
			// Obsidian's workspace can be complex. Best to observe the layout.
			// A simple strategy is to observe document.body but filter carefully, 
			// or observe specific leaf containers. 
			// For simplicity and robustness, we can observe the active leaf's view content.
			// But active leaf changes. 
			// Let's try observing the workspace container.
		}, 1000));

		// Actually, a better way in Obsidian is to listen to 'layout-change' or just observe document.body
		// but scoped to .markdown-preview-view

		const config = { childList: true, subtree: true };
		// We observe the whole body to catch all changes, but we filter in the callback.
		// This might be expensive. Better to target .app-container
		const target = document.body;
		this.observer.observe(target, config);
	}

	processExistingDiagrams() {
		const diagrams = document.querySelectorAll('.mermaid');
		diagrams.forEach(el => this.addClickListener(el as HTMLElement));
	}

	addClickListener(el: HTMLElement) {
		if (!this.settings.enableLightbox) return;

		// Avoid adding duplicate listeners
		if (el.getAttribute('data-mermaid-lightbox-init') === 'true') return;

		el.setAttribute('data-mermaid-lightbox-init', 'true');
		el.style.cursor = 'zoom-in';
		el.addEventListener('click', this.handleDiagramClick);
	}

	handleDiagramClick = (evt: Event) => {
		if (!this.settings.enableLightbox) return;

		const target = evt.currentTarget as HTMLElement;
		// Find the SVG inside
		const svg = target.querySelector('svg');
		if (svg) {
			new MermaidModal(this.app, svg.outerHTML, this.settings.backdropOpacity).open();
			evt.stopPropagation();
		}
	}
}

class MermaidModal extends Modal {
	svgContent: string;
	panZoomInstance: SvgPanZoom.Instance;
	backdropOpacity: number;

	constructor(app: App, svgContent: string, backdropOpacity: number) {
		super(app);
		this.svgContent = svgContent;
		this.backdropOpacity = backdropOpacity;
	}

	onOpen() {
		const { contentEl, modalEl } = this;

		// Apply backdrop opacity
		// The modal background is usually handled by .modal-bg
		// We can try to find it or style the container.
		// Obsidian creates a .modal-bg element sibling to .modal
		const container = this.containerEl; // This is the wrapper
		const bg = container.querySelector('.modal-bg') as HTMLElement;
		if (bg) {
			bg.style.opacity = this.backdropOpacity.toString();
			bg.style.backgroundColor = 'black'; // Ensure it's dark
		}

		modalEl.addClass('mermaid-lightbox-modal');
		// Clear default styles that might interfere
		modalEl.style.width = '90vw';
		modalEl.style.height = '90vh';
		modalEl.style.maxWidth = 'none';
		modalEl.style.maxHeight = 'none';
		modalEl.style.padding = '0';
		modalEl.style.overflow = 'hidden';
		modalEl.style.backgroundColor = 'transparent';
		modalEl.style.boxShadow = 'none';

		contentEl.style.width = '100%';
		contentEl.style.height = '100%';
		contentEl.style.display = 'flex';
		contentEl.style.justifyContent = 'center';
		contentEl.style.alignItems = 'center';
		contentEl.style.overflow = 'hidden';

		// Insert SVG
		contentEl.innerHTML = this.svgContent;
		const svg = contentEl.querySelector('svg');

		if (svg) {
			svg.style.width = '100%';
			svg.style.height = '100%';
			svg.style.maxWidth = '100%';
			svg.style.maxHeight = '100%';

			// Initialize svg-pan-zoom
			// We need to wait for the DOM to settle? Usually synchronous here.
			// But svg-pan-zoom expects the element to be in DOM and have dimensions.

			// Ensure SVG has an ID for svg-pan-zoom if needed, or pass element
			// svg-pan-zoom works with element.

			try {
				this.panZoomInstance = svgPanZoom(svg as unknown as SVGElement, {
					zoomEnabled: true,
					controlIconsEnabled: true,
					fit: true,
					center: true,
					minZoom: 0.1,
					maxZoom: 10
				});
			} catch (e) {
				console.error("Failed to initialize svg-pan-zoom", e);
			}
		}

		// Add close button if not present (Obsidian adds one by default, but we might want to customize)
	}

	onClose() {
		if (this.panZoomInstance) {
			this.panZoomInstance.destroy();
		}
		const { contentEl } = this;
		contentEl.empty();
	}
}

class MermaidLightboxSettingTab extends PluginSettingTab {
	plugin: MermaidLightboxPlugin;

	constructor(app: App, plugin: MermaidLightboxPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		containerEl.createEl('h2', { text: 'Mermaid Lightbox Settings' });

		new Setting(containerEl)
			.setName('Enable Lightbox')
			.setDesc('Enable click-to-zoom for Mermaid diagrams.')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableLightbox)
				.onChange(async (value) => {
					this.plugin.settings.enableLightbox = value;
					await this.plugin.saveSettings();
					// Refresh listeners
					if (value) {
						this.plugin.processExistingDiagrams();
					} else {
						// We would need to remove listeners, but reload is easier.
						// Or we can just check the setting in the click handler.
						// The click handler checks the setting, so we just need to update cursor.
						const diagrams = document.querySelectorAll('.mermaid');
						diagrams.forEach(el => (el as HTMLElement).style.cursor = value ? 'zoom-in' : '');
					}
				}));

		new Setting(containerEl)
			.setName('Backdrop Opacity')
			.setDesc('Opacity of the dark background (0.0 - 1.0).')
			.addSlider(slider => slider
				.setLimits(0, 1, 0.1)
				.setValue(this.plugin.settings.backdropOpacity)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.backdropOpacity = value;
					await this.plugin.saveSettings();
				}));
	}
}

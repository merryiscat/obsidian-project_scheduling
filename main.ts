import { App, Modal, Notice, Plugin, PluginSettingTab, Setting, TFolder, TFile, MarkdownView } from 'obsidian';
import { DASHBOARD_TEMPLATE } from './src/templates/dashboard';
import { SCHEDULE_TEMPLATE } from './src/templates/schedule';
import { KanbanView, VIEW_TYPE_KANBAN } from './src/kanban/KanbanView';
import { KANBAN_STYLES } from './src/kanban/styles';

interface ProjectDashboardSettings {
	weekStartDay: 'monday' | 'sunday';
	todoSectionName: string;
	inProgressSectionName: string;
	completedSectionName: string;
	dateMetadataFormat: string;
	scheduleFileName: string;
	autoCreateSchedule: boolean;
}

const DEFAULT_SETTINGS: ProjectDashboardSettings = {
	weekStartDay: 'monday',
	todoSectionName: 'ToDo',
	inProgressSectionName: 'In-Progress',
	completedSectionName: 'Completed',
	dateMetadataFormat: '@{YYYY-MM-DD}',
	scheduleFileName: '통합 일정 관리.md',
	autoCreateSchedule: true
}

export default class ProjectDashboardPlugin extends Plugin {
	settings: ProjectDashboardSettings;

	async onload() {
		await this.loadSettings();

		// Register Kanban View
		this.registerView(
			VIEW_TYPE_KANBAN,
			(leaf) => new KanbanView(leaf)
		);

		// Create Project 명령어
		this.addCommand({
			id: 'create-project',
			name: 'Create Project',
			callback: async () => {
				await this.createProject();
			}
		});

		// Create Integrated Schedule 명령어
		this.addCommand({
			id: 'create-schedule',
			name: 'Create Integrated Schedule',
			callback: async () => {
				await this.createIntegratedSchedule();
			}
		});

		// Open as Kanban 명령어
		this.addCommand({
			id: 'open-as-kanban',
			name: 'Open current file as Kanban',
			checkCallback: (checking: boolean) => {
				const file = this.app.workspace.getActiveFile();
				if (file && file.extension === 'md') {
					if (!checking) {
						this.openAsKanban(file);
					}
					return true;
				}
				return false;
			}
		});

		// 플러그인 활성화 시 통합 일정 자동 생성
		if (this.settings.autoCreateSchedule) {
			this.app.workspace.onLayoutReady(async () => {
				await this.checkAndCreateSchedule();
			});
		}

		// 설정 탭 추가
		this.addSettingTab(new ProjectDashboardSettingTab(this.app, this));

		// Load CSS
		this.loadStyles();

		// 파일이 열릴 때 frontmatter를 확인하여 칸반 뷰로 전환
		this.registerEvent(
			this.app.workspace.on('file-open', async (file) => {
				if (file) {
					const content = await this.app.vault.read(file);
					// frontmatter에 kanban-plugin: board가 있는지 확인
					if (content.includes('kanban-plugin: board')) {
						setTimeout(async () => {
							const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
							if (activeView && activeView.file?.path === file.path) {
								const leaf = activeView.leaf;
								await leaf.setViewState({
									type: VIEW_TYPE_KANBAN,
									state: { file: file.path }
								});
							}
						}, 100);
					}
				}
			})
		);

		console.log('Project Dashboard plugin loaded');
	}

	/**
	 * Load kanban styles
	 */
	loadStyles() {
		const styleEl = document.createElement('style');
		styleEl.id = 'project-dashboard-kanban-styles';
		styleEl.textContent = KANBAN_STYLES;
		document.head.appendChild(styleEl);
	}

	onunload() {
		console.log('Project Dashboard plugin unloaded');
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	/**
	 * Create Project: 프로젝트 폴더 + Dashboard 생성
	 */
	async createProject() {
		const projectName = await this.promptForProjectName();
		if (!projectName) {
			new Notice('Project creation cancelled');
			return;
		}

		try {
			// 프로젝트 폴더 생성
			const folderPath = projectName;
			const folder = this.app.vault.getAbstractFileByPath(folderPath);

			if (folder instanceof TFolder) {
				new Notice(`Folder "${projectName}" already exists`);
				return;
			}

			await this.app.vault.createFolder(folderPath);
			new Notice(`Project folder "${projectName}" created`);

			// Dashboard.md 생성
			const dashboardPath = `${folderPath}/Dashboard.md`;
			await this.app.vault.create(dashboardPath, DASHBOARD_TEMPLATE);
			new Notice(`Dashboard created at ${dashboardPath}`);

			// Dashboard 파일을 칸반 뷰로 열기
			const dashboardFile = this.app.vault.getAbstractFileByPath(dashboardPath);
			if (dashboardFile instanceof TFile) {
				const leaf = this.app.workspace.getLeaf();
				await leaf.setViewState({
					type: VIEW_TYPE_KANBAN,
					state: { file: dashboardPath }
				});
			}

		} catch (error) {
			console.error('Error creating project:', error);
			new Notice(`Failed to create project: ${error.message}`);
		}
	}

	/**
	 * 프로젝트 이름 입력 받기
	 */
	async promptForProjectName(): Promise<string | null> {
		return new Promise((resolve) => {
			const modal = new ProjectNameModal(this.app, (name) => {
				resolve(name);
			});
			modal.open();
		});
	}

	/**
	 * Create Integrated Schedule: 통합 일정 관리 페이지 생성
	 */
	async createIntegratedSchedule() {
		const fileName = this.settings.scheduleFileName;

		try {
			// 이미 존재하는지 확인
			const existingFile = this.app.vault.getAbstractFileByPath(fileName);
			if (existingFile instanceof TFile) {
				new Notice(`"${fileName}" already exists`);
				await this.app.workspace.getLeaf().openFile(existingFile);
				return;
			}

			// 통합 일정 파일 생성
			const file = await this.app.vault.create(fileName, SCHEDULE_TEMPLATE);
			new Notice(`Integrated Schedule created: ${fileName}`);

			// 파일 열기
			await this.app.workspace.getLeaf().openFile(file);

		} catch (error) {
			console.error('Error creating integrated schedule:', error);
			new Notice(`Failed to create schedule: ${error.message}`);
		}
	}

	/**
	 * 통합 일정 파일이 없으면 자동 생성
	 */
	async checkAndCreateSchedule() {
		const fileName = this.settings.scheduleFileName;
		const existingFile = this.app.vault.getAbstractFileByPath(fileName);

		if (!existingFile) {
			console.log('Integrated schedule not found, creating...');
			await this.createIntegratedSchedule();
		}
	}

	/**
	 * 파일을 칸반 뷰로 열기
	 */
	async openAsKanban(file: TFile) {
		const leaf = this.app.workspace.getLeaf();
		await leaf.setViewState({
			type: VIEW_TYPE_KANBAN,
			state: { file: file.path }
		});
	}
}

/**
 * 프로젝트 이름 입력 모달
 */
class ProjectNameModal extends Modal {
	result: string;
	onSubmit: (result: string | null) => void;

	constructor(app: App, onSubmit: (result: string | null) => void) {
		super(app);
		this.onSubmit = onSubmit;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'Create New Project' });

		const inputContainer = contentEl.createDiv();
		inputContainer.style.marginBottom = '1em';

		const input = inputContainer.createEl('input', {
			type: 'text',
			placeholder: 'Enter project name',
		});
		input.style.width = '100%';
		input.style.padding = '0.5em';

		input.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') {
				this.submit(input.value);
			} else if (e.key === 'Escape') {
				this.close();
				this.onSubmit(null);
			}
		});

		const buttonContainer = contentEl.createDiv();
		buttonContainer.style.display = 'flex';
		buttonContainer.style.gap = '0.5em';
		buttonContainer.style.justifyContent = 'flex-end';

		const cancelButton = buttonContainer.createEl('button', { text: 'Cancel' });
		cancelButton.addEventListener('click', () => {
			this.close();
			this.onSubmit(null);
		});

		const createButton = buttonContainer.createEl('button', {
			text: 'Create',
			cls: 'mod-cta'
		});
		createButton.addEventListener('click', () => {
			this.submit(input.value);
		});

		input.focus();
	}

	submit(value: string) {
		if (value && value.trim()) {
			this.close();
			this.onSubmit(value.trim());
		} else {
			new Notice('Please enter a project name');
		}
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}

/**
 * 설정 탭
 */
class ProjectDashboardSettingTab extends PluginSettingTab {
	plugin: ProjectDashboardPlugin;

	constructor(app: App, plugin: ProjectDashboardPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'Project Dashboard Settings' });

		// 주 시작일 설정
		new Setting(containerEl)
			.setName('Week Start Day')
			.setDesc('Choose which day the week starts on')
			.addDropdown(dropdown => dropdown
				.addOption('monday', 'Monday')
				.addOption('sunday', 'Sunday')
				.setValue(this.plugin.settings.weekStartDay)
				.onChange(async (value: 'monday' | 'sunday') => {
					this.plugin.settings.weekStartDay = value;
					await this.plugin.saveSettings();
				}));

		// 섹션 이름 설정
		containerEl.createEl('h3', { text: 'Section Names' });

		new Setting(containerEl)
			.setName('ToDo Section')
			.setDesc('Name for the ToDo section')
			.addText(text => text
				.setPlaceholder('ToDo')
				.setValue(this.plugin.settings.todoSectionName)
				.onChange(async (value) => {
					this.plugin.settings.todoSectionName = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('In-Progress Section')
			.setDesc('Name for the In-Progress section')
			.addText(text => text
				.setPlaceholder('In-Progress')
				.setValue(this.plugin.settings.inProgressSectionName)
				.onChange(async (value) => {
					this.plugin.settings.inProgressSectionName = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Completed Section')
			.setDesc('Name for the Completed section')
			.addText(text => text
				.setPlaceholder('Completed')
				.setValue(this.plugin.settings.completedSectionName)
				.onChange(async (value) => {
					this.plugin.settings.completedSectionName = value;
					await this.plugin.saveSettings();
				}));

		// 통합 일정 설정
		containerEl.createEl('h3', { text: 'Integrated Schedule' });

		new Setting(containerEl)
			.setName('Schedule File Name')
			.setDesc('Name of the integrated schedule file')
			.addText(text => text
				.setPlaceholder('통합 일정 관리.md')
				.setValue(this.plugin.settings.scheduleFileName)
				.onChange(async (value) => {
					this.plugin.settings.scheduleFileName = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Auto-create Schedule')
			.setDesc('Automatically create integrated schedule on plugin activation')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.autoCreateSchedule)
				.onChange(async (value) => {
					this.plugin.settings.autoCreateSchedule = value;
					await this.plugin.saveSettings();
				}));

		// 날짜 형식 정보
		containerEl.createEl('h3', { text: 'Date Format' });

		const dateFormatDesc = containerEl.createEl('p', {
			text: 'Current date format: @{YYYY-MM-DD}'
		});
		dateFormatDesc.style.color = 'var(--text-muted)';
		dateFormatDesc.style.fontSize = '0.9em';
	}
}

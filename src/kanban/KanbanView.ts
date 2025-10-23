import { ItemView, WorkspaceLeaf, TFile, Menu } from 'obsidian';
import { MarkdownParser, KanbanBoard, KanbanColumn, KanbanTask } from './MarkdownParser';

export const VIEW_TYPE_KANBAN = 'kanban-board-view';

export class KanbanView extends ItemView {
	private file: TFile | null;
	private board: KanbanBoard;

	constructor(leaf: WorkspaceLeaf, file?: TFile) {
		super(leaf);
		this.file = file || null;
	}

	getViewType(): string {
		return VIEW_TYPE_KANBAN;
	}

	getDisplayText(): string {
		return this.file?.basename || 'Kanban Board';
	}

	getIcon(): string {
		return 'layout-dashboard';
	}

	async onOpen() {
		const contentEl = this.containerEl.children[1] as HTMLElement;
		contentEl.empty();
		contentEl.addClass('kanban-board-container');

		if (this.file) {
			await this.loadAndRender();
		}
	}

	async setState(state: any, result: any): Promise<void> {
		if (state?.file) {
			const file = this.app.vault.getAbstractFileByPath(state.file);
			if (file instanceof TFile) {
				this.file = file;
				await this.loadAndRender();
			}
		}
	}

	getState(): any {
		return {
			file: this.file?.path
		};
	}

	async onClose() {
		const contentEl = this.containerEl.children[1] as HTMLElement;
		contentEl.empty();
	}

	/**
	 * Load file content and render board
	 */
	async loadAndRender() {
		if (!this.file) return;

		const content = await this.app.vault.read(this.file);
		this.board = MarkdownParser.parse(content);
		this.render();
	}

	/**
	 * Render the kanban board
	 */
	render() {
		const contentEl = this.containerEl.children[1] as HTMLElement;
		contentEl.empty();
		contentEl.addClass('kanban-board-container');

		const boardEl = contentEl.createDiv({ cls: 'kanban-board' });

		for (const column of this.board.columns) {
			this.renderColumn(boardEl, column);
		}
	}

	/**
	 * Render a single column
	 */
	private renderColumn(boardEl: HTMLElement, column: KanbanColumn) {
		const columnEl = boardEl.createDiv({ cls: 'kanban-column' });

		// Column header
		const headerEl = columnEl.createDiv({ cls: 'kanban-column-header' });

		const titleContainer = headerEl.createDiv({ cls: 'kanban-column-title' });
		titleContainer.createEl('h3', { text: column.name });
		titleContainer.createEl('span', {
			text: `${column.tasks.length}`,
			cls: 'kanban-column-count'
		});

		// Add task button
		const addButton = headerEl.createEl('button', {
			text: '+',
			cls: 'kanban-add-button'
		});
		addButton.addEventListener('click', () => {
			this.addTask(column.name);
		});

		// Column content (drop zone)
		const contentEl = columnEl.createDiv({ cls: 'kanban-column-content' });
		contentEl.setAttribute('data-column-name', column.name);

		// Enable drop
		this.setupDropZone(contentEl, column.name);

		// Render tasks
		column.tasks.forEach((task, index) => {
			this.renderTask(contentEl, task, column.name, index);
		});
	}

	/**
	 * Render a single task card
	 */
	private renderTask(
		contentEl: HTMLElement,
		task: KanbanTask,
		columnName: string,
		taskIndex: number
	) {
		const cardEl = contentEl.createDiv({ cls: 'kanban-card' });
		cardEl.setAttribute('draggable', 'true');
		cardEl.setAttribute('data-task-index', taskIndex.toString());
		cardEl.setAttribute('data-column-name', columnName);

		if (task.completed) {
			cardEl.addClass('kanban-card-completed');
		}

		// Checkbox
		const checkboxEl = cardEl.createEl('input', {
			type: 'checkbox',
			cls: 'kanban-card-checkbox'
		});
		checkboxEl.checked = task.completed;
		checkboxEl.addEventListener('click', async (e) => {
			e.stopPropagation();
			await this.toggleTask(columnName, taskIndex);
		});

		// Task text
		const textEl = cardEl.createDiv({ cls: 'kanban-card-text' });

		// Parse text and date separately
		let displayText = task.text;
		if (task.dateMetadata) {
			displayText = task.text.replace(task.dateMetadata, '').trim();
		}

		textEl.setText(displayText);

		// Date badge if exists
		if (task.dateMetadata) {
			const dateEl = cardEl.createDiv({ cls: 'kanban-card-date' });
			dateEl.setText(task.dateMetadata);
		}

		// Setup drag
		this.setupDrag(cardEl, taskIndex, columnName);

		// Context menu
		cardEl.addEventListener('contextmenu', (e) => {
			e.preventDefault();
			this.showTaskMenu(e, task, columnName, taskIndex);
		});
	}

	/**
	 * Setup drag events for a card
	 */
	private setupDrag(cardEl: HTMLElement, taskIndex: number, columnName: string) {
		cardEl.addEventListener('dragstart', (e: DragEvent) => {
			e.dataTransfer!.effectAllowed = 'move';
			e.dataTransfer!.setData('taskIndex', taskIndex.toString());
			e.dataTransfer!.setData('sourceColumn', columnName);
			cardEl.addClass('kanban-card-dragging');
		});

		cardEl.addEventListener('dragend', () => {
			cardEl.removeClass('kanban-card-dragging');
		});
	}

	/**
	 * Setup drop zone events for a column
	 */
	private setupDropZone(contentEl: HTMLElement, columnName: string) {
		contentEl.addEventListener('dragover', (e: DragEvent) => {
			e.preventDefault();
			e.dataTransfer!.dropEffect = 'move';
			contentEl.addClass('kanban-column-drag-over');
		});

		contentEl.addEventListener('dragleave', () => {
			contentEl.removeClass('kanban-column-drag-over');
		});

		contentEl.addEventListener('drop', async (e: DragEvent) => {
			e.preventDefault();
			contentEl.removeClass('kanban-column-drag-over');

			const taskIndex = parseInt(e.dataTransfer!.getData('taskIndex'));
			const sourceColumn = e.dataTransfer!.getData('sourceColumn');

			if (sourceColumn !== columnName) {
				await this.moveTask(taskIndex, sourceColumn, columnName);
			}
		});
	}

	/**
	 * Move task between columns
	 */
	private async moveTask(
		taskIndex: number,
		sourceColumnName: string,
		targetColumnName: string
	) {
		try {
			this.board = MarkdownParser.moveTask(
				this.board,
				taskIndex,
				sourceColumnName,
				targetColumnName
			);

			await this.save();
			this.render();
		} catch (error) {
			console.error('Error moving task:', error);
		}
	}

	/**
	 * Toggle task completion
	 */
	private async toggleTask(columnName: string, taskIndex: number) {
		try {
			this.board = MarkdownParser.toggleTask(this.board, columnName, taskIndex);
			await this.save();
			this.render();
		} catch (error) {
			console.error('Error toggling task:', error);
		}
	}

	/**
	 * Show context menu for task
	 */
	private showTaskMenu(
		event: MouseEvent,
		task: KanbanTask,
		columnName: string,
		taskIndex: number
	) {
		const menu = new Menu();

		menu.addItem((item) =>
			item
				.setTitle('Create note from card')
				.setIcon('file-plus')
				.onClick(async () => {
					await this.createNoteFromCard(task, columnName, taskIndex);
				})
		);

		menu.addItem((item) =>
			item
				.setTitle('Delete task')
				.setIcon('trash')
				.onClick(async () => {
					await this.deleteTask(columnName, taskIndex);
				})
		);

		menu.showAtMouseEvent(event);
	}

	/**
	 * Create a new note from task card (with bug fix for date metadata)
	 */
	private async createNoteFromCard(
		task: KanbanTask,
		columnName: string,
		taskIndex: number
	) {
		// Extract title without date metadata
		let noteTitle = task.text;
		if (task.dateMetadata) {
			noteTitle = task.text.replace(task.dateMetadata, '').trim();
		}

		// Remove any existing wiki links
		noteTitle = noteTitle.replace(/\[\[([^\]]+)\]\]/g, '$1').trim();

		if (!noteTitle) {
			return;
		}

		if (!this.file) return;

		try {
			// Create the new note
			const newFile = await this.app.vault.create(
				`${noteTitle}.md`,
				''
			);

			// Generate markdown link
			const markdownLink = this.app.fileManager.generateMarkdownLink(
				newFile,
				this.file.path
			);

			// Update task text: link + date metadata outside (bug fix!)
			const column = this.board.columns.find(c => c.name === columnName);
			if (column && column.tasks[taskIndex]) {
				column.tasks[taskIndex].text = task.dateMetadata
					? `${markdownLink} ${task.dateMetadata}`
					: markdownLink;

				await this.save();
				this.render();
			}
		} catch (error) {
			console.error('Error creating note from card:', error);
		}
	}

	/**
	 * Add a new task
	 */
	private async addTask(columnName: string) {
		const taskText = prompt('새 작업 입력:');
		if (taskText && taskText.trim()) {
			const column = this.board.columns.find(c => c.name === columnName);
			if (column) {
				column.tasks.push({
					text: taskText.trim(),
					completed: false
				});
				await this.save();
				this.render();
			}
		}
	}

	/**
	 * Delete a task
	 */
	private async deleteTask(columnName: string, taskIndex: number) {
		const column = this.board.columns.find(c => c.name === columnName);
		if (column) {
			column.tasks.splice(taskIndex, 1);
			await this.save();
			this.render();
		}
	}

	/**
	 * Save board to file
	 */
	private async save() {
		if (!this.file) return;
		const content = MarkdownParser.generate(this.board);
		await this.app.vault.modify(this.file, content);
	}
}

/**
 * Markdown Parser for Kanban Boards
 * Parses and generates markdown content for kanban boards
 */

export interface KanbanTask {
	text: string;
	completed: boolean;
	dateMetadata?: string; // @{YYYY-MM-DD} format
}

export interface KanbanColumn {
	name: string;
	tasks: KanbanTask[];
}

export interface KanbanBoard {
	columns: KanbanColumn[];
}

export class MarkdownParser {
	/**
	 * Parse markdown content into KanbanBoard structure
	 */
	static parse(content: string): KanbanBoard {
		const lines = content.split('\n');
		const columns: KanbanColumn[] = [];
		let currentColumn: KanbanColumn | null = null;
		let currentColumnName = '';

		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];

			// Column header (## ColumnName) - old format
			if (line.startsWith('## ')) {
				const columnName = line.substring(3).trim();
				currentColumn = { name: columnName, tasks: [] };
				columns.push(currentColumn);
				currentColumnName = columnName;
				continue;
			}

			// Column separator (---) - new format
			// Look ahead to find column name (first non-empty, non-separator line after ---)
			if (line.trim() === '---' && !line.startsWith('---\nkanban-plugin')) {
				// Find the column name in previous non-empty lines or next line
				let columnName = '';

				// Check if previous line has column name
				if (i > 0) {
					const prevLine = lines[i - 1].trim();
					if (prevLine && !prevLine.startsWith('-') && !prevLine.match(/^- \[([ x])\]/)) {
						columnName = prevLine;
					}
				}

				// If no name found above, check next line
				if (!columnName && i < lines.length - 1) {
					const nextLine = lines[i + 1].trim();
					if (nextLine && !nextLine.startsWith('-') && !nextLine.match(/^- \[([ x])\]/)) {
						columnName = nextLine;
					}
				}

				if (columnName && columnName !== currentColumnName) {
					currentColumn = { name: columnName, tasks: [] };
					columns.push(currentColumn);
					currentColumnName = columnName;
				}
				continue;
			}

			// Skip line if it's a column name we already processed
			if (line.trim() === currentColumnName) {
				continue;
			}

			// Task line (- [ ] or - [x])
			if (currentColumn && line.trim().match(/^- \[([ x])\]/)) {
				const completed = line.includes('[x]');
				let taskText = line.replace(/^- \[([ x])\]\s*/, '').trim();

				// Extract date metadata if exists
				const dateMatch = taskText.match(/@\{([^}]+)\}/);
				let dateMetadata: string | undefined;

				if (dateMatch) {
					dateMetadata = dateMatch[0]; // Full @{YYYY-MM-DD}
					// Keep date in text for now, we'll handle display separately
				}

				currentColumn.tasks.push({
					text: taskText,
					completed,
					dateMetadata
				});
			}
		}

		return { columns };
	}

	/**
	 * Generate markdown content from KanbanBoard structure
	 */
	static generate(board: KanbanBoard): string {
		const lines: string[] = [];

		// Add frontmatter
		lines.push('---');
		lines.push('kanban-plugin: board');
		lines.push('---');
		lines.push('');

		// Add columns and tasks with --- separators
		for (let i = 0; i < board.columns.length; i++) {
			const column = board.columns[i];

			// Add column name
			lines.push(column.name);

			// Add tasks
			for (const task of column.tasks) {
				const checkbox = task.completed ? '[x]' : '[ ]';
				lines.push(`- ${checkbox} ${task.text}`);
			}

			// Add separator (except after last column)
			if (i < board.columns.length - 1) {
				lines.push('');
				lines.push('---');
				lines.push('');
			}
		}

		// Add kanban settings footer
		lines.push('');
		lines.push('');
		lines.push('%% kanban:settings');
		lines.push('```');
		lines.push('{"kanban-plugin":"board","list-collapse":[false,false,false]}');
		lines.push('```');
		lines.push('%%');

		return lines.join('\n');
	}

	/**
	 * Move a task from one column to another
	 */
	static moveTask(
		board: KanbanBoard,
		taskIndex: number,
		sourceColumnName: string,
		targetColumnName: string
	): KanbanBoard {
		const sourceColumn = board.columns.find(c => c.name === sourceColumnName);
		const targetColumn = board.columns.find(c => c.name === targetColumnName);

		if (!sourceColumn || !targetColumn) {
			throw new Error('Column not found');
		}

		if (taskIndex < 0 || taskIndex >= sourceColumn.tasks.length) {
			throw new Error('Invalid task index');
		}

		// Remove task from source
		const [task] = sourceColumn.tasks.splice(taskIndex, 1);

		// Add to target
		targetColumn.tasks.push(task);

		return board;
	}

	/**
	 * Toggle task completion status
	 */
	static toggleTask(
		board: KanbanBoard,
		columnName: string,
		taskIndex: number
	): KanbanBoard {
		const column = board.columns.find(c => c.name === columnName);

		if (!column) {
			throw new Error('Column not found');
		}

		if (taskIndex < 0 || taskIndex >= column.tasks.length) {
			throw new Error('Invalid task index');
		}

		column.tasks[taskIndex].completed = !column.tasks[taskIndex].completed;

		return board;
	}
}

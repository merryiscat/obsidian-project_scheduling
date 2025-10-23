export const KANBAN_STYLES = `
/* Kanban Board Container */
.kanban-board-container {
	height: 100%;
	overflow: auto;
	padding: 20px;
}

.kanban-board {
	display: flex;
	gap: 20px;
	min-height: 100%;
	align-items: flex-start;
}

/* Column Styles */
.kanban-column {
	flex: 1;
	min-width: 400px;
	max-width: 500px;
	background-color: var(--background-secondary);
	border-radius: 8px;
	padding: 16px;
	display: flex;
	flex-direction: column;
	height: calc(100vh - 120px);
}

.kanban-column-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 8px 12px;
	margin-bottom: 12px;
	border-bottom: 2px solid var(--background-modifier-border);
}

.kanban-column-title {
	display: flex;
	align-items: center;
	gap: 8px;
}

.kanban-column-header h3 {
	margin: 0;
	font-size: 16px;
	font-weight: 600;
	color: var(--text-normal);
}

.kanban-column-count {
	background-color: var(--background-modifier-border);
	color: var(--text-muted);
	padding: 2px 8px;
	border-radius: 12px;
	font-size: 12px;
	font-weight: 500;
}

.kanban-add-button {
	background-color: var(--interactive-accent);
	color: var(--text-on-accent);
	border: none;
	border-radius: 4px;
	width: 24px;
	height: 24px;
	font-size: 18px;
	font-weight: bold;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.2s ease;
	padding: 0;
	line-height: 1;
}

.kanban-add-button:hover {
	background-color: var(--interactive-accent-hover);
	transform: scale(1.1);
}

.kanban-add-button:active {
	transform: scale(0.95);
}

/* Column Content (Drop Zone) */
.kanban-column-content {
	flex: 1;
	min-height: 200px;
	max-height: calc(100vh - 220px);
	overflow-y: auto;
	padding: 4px;
	border-radius: 4px;
	transition: background-color 0.2s;
}

.kanban-column-content.kanban-column-drag-over {
	background-color: var(--background-modifier-hover);
	outline: 2px dashed var(--interactive-accent);
	outline-offset: -4px;
}

/* Card Styles */
.kanban-card {
	background-color: var(--background-primary);
	border: 1px solid var(--background-modifier-border);
	border-radius: 6px;
	padding: 12px;
	margin-bottom: 8px;
	cursor: grab;
	transition: all 0.2s;
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.kanban-card:hover {
	border-color: var(--interactive-accent);
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
	transform: translateY(-1px);
}

.kanban-card:active {
	cursor: grabbing;
}

.kanban-card.kanban-card-dragging {
	opacity: 0.5;
	cursor: grabbing;
}

.kanban-card.kanban-card-completed {
	opacity: 0.7;
}

.kanban-card.kanban-card-completed .kanban-card-text {
	text-decoration: line-through;
	color: var(--text-muted);
}

/* Card Components */
.kanban-card-checkbox {
	cursor: pointer;
	margin-right: 8px;
}

.kanban-card-text {
	flex: 1;
	color: var(--text-normal);
	font-size: 14px;
	line-height: 1.5;
	word-wrap: break-word;
}

.kanban-card-date {
	display: inline-block;
	background-color: var(--interactive-accent);
	color: var(--text-on-accent);
	padding: 2px 8px;
	border-radius: 4px;
	font-size: 11px;
	font-weight: 500;
	align-self: flex-start;
}

/* Responsive Design */
@media (max-width: 1024px) {
	.kanban-board {
		flex-direction: column;
	}

	.kanban-column {
		max-width: 100%;
		width: 100%;
	}
}

/* Dark Mode Adjustments */
.theme-dark .kanban-card {
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.theme-dark .kanban-card:hover {
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}
`;

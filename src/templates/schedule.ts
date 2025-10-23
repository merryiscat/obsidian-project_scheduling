export const SCHEDULE_TEMPLATE = `---


---
## 전체 일정
### 전주
\`\`\`dataviewjs
const files = app.vault.getMarkdownFiles().filter(f => f.name === "Dashboard.md")
const tasks = []

for (let file of files) {
    const content = await app.vault.read(file)
    const lines = content.split('\\n')
    const projectName = file.parent.name

    let currentSection = ''
    for (let line of lines) {
        if (line.startsWith('## ')) {
            currentSection = line.replace('## ', '').trim()
        }

        const dateMatch = line.match(/@\\{(\\d{4}-\\d{2}-\\d{2})\\}/)
        if (dateMatch && line.includes('- [ ]')) {
            const taskText = line.replace(/- \\[ \\]/, '').replace(/@\\{\\d{4}-\\d{2}-\\d{2}\\}/, '').trim()
            const isCompleted = currentSection === 'Completed'
            const isInProgress = currentSection === 'In-Progress'

            tasks.push({
                date: dateMatch[1],
                project: projectName,
                task: taskText,
                status: currentSection,
                completed: isCompleted,
                inProgress: isInProgress
            })
        }
    }
}

// 지난주 범위 계산 (월요일 시작)
const today = new Date()
const dayOfWeek = today.getDay()
const lastMonday = new Date(today)
lastMonday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) - 7)
const lastSunday = new Date(lastMonday)
lastSunday.setDate(lastMonday.getDate() + 6)

// 작업별로 데이터 수집
const taskMap = {}
for (let task of tasks) {
    const taskDeadline = new Date(task.date)
    const taskKey = \`\${task.project}|||\${task.task}\`

    if (!taskMap[taskKey]) {
        taskMap[taskKey] = {
            project: task.project,
            task: task.task,
            deadline: task.date,
            deadlineDate: taskDeadline,
            inProgress: task.inProgress,
            completed: task.completed,
            dates: {}
        }
    }

    // In Progress 작업: 지난주 시작일부터 마감일까지 표시
    if (task.inProgress && taskDeadline >= lastMonday) {
        // 마감일 시간 제거 (날짜 비교용)
        taskDeadline.setHours(0, 0, 0, 0)

        for (let i = 0; i < 7; i++) {
            const currentDate = new Date(lastMonday)
            currentDate.setDate(lastMonday.getDate() + i)
            currentDate.setHours(0, 0, 0, 0) // 시간 제거
            const currentDateStr = \`\${currentDate.getFullYear()}-\${String(currentDate.getMonth() + 1).padStart(2, '0')}-\${String(currentDate.getDate()).padStart(2, '0')}\`

            if (currentDate <= taskDeadline && currentDate <= lastSunday) {
                // 마감일인지 확인 (날짜 비교)
                const isDeadline = (currentDate.getFullYear() === taskDeadline.getFullYear() &&
                                   currentDate.getMonth() === taskDeadline.getMonth() &&
                                   currentDate.getDate() === taskDeadline.getDate())
                taskMap[taskKey].dates[currentDateStr] = isDeadline ? 'deadline' : 'progress'
            }
        }
    } else if (taskDeadline >= lastMonday && taskDeadline <= lastSunday) {
        // 다른 작업: 마감일에만 표시
        taskMap[taskKey].dates[task.date] = 'deadline'
    }
}

const weekTasks = Object.values(taskMap).filter(t => Object.keys(t.dates).length > 0)

// 주간 테이블 생성 (작업별 행)
const dayNames = ['월', '화', '수', '목', '금', '토', '일']

// 헤더 행: 요일
let weekTable = '| 요일 |'
for (let i = 0; i < 7; i++) {
    weekTable += \` \${dayNames[i]} |\`
}
weekTable += '\\n|'

// 구분선
for (let i = 0; i < 8; i++) {
    weekTable += '------|'
}
weekTable += '\\n'

// 날짜 행
weekTable += '| **날짜** |'
for (let i = 0; i < 7; i++) {
    const date = new Date(lastMonday)
    date.setDate(lastMonday.getDate() + i)
    weekTable += \` \${date.getMonth() + 1}/\${date.getDate()} |\`
}
weekTable += '\\n'

// 작업별 행
for (let taskInfo of weekTasks) {
    weekTable += \`| **[\${taskInfo.project}](\${taskInfo.project}/Dashboard.md)**<br>\${taskInfo.task} |\`

    for (let i = 0; i < 7; i++) {
        const date = new Date(lastMonday)
        date.setDate(lastMonday.getDate() + i)
        const dateStr = \`\${date.getFullYear()}-\${String(date.getMonth() + 1).padStart(2, '0')}-\${String(date.getDate()).padStart(2, '0')}\`

        let marker = ''
        if (taskInfo.dates[dateStr]) {
            if (taskInfo.dates[dateStr] === 'deadline') {
                // 마감일: 색깔 있는 동그라미
                const deadlineDate = new Date(taskInfo.deadline)
                deadlineDate.setHours(0, 0, 0, 0)
                const todayDate = new Date()
                todayDate.setHours(0, 0, 0, 0)
                const isOverdue = deadlineDate < todayDate

                if (taskInfo.completed) {
                    // 완료된 작업: 마감일 지났어도 표시 안함
                    if (!isOverdue) {
                        marker = '<span style="color:#4CAF50">●</span>' // 완료: 초록색
                    }
                } else if (taskInfo.inProgress) {
                    if (isOverdue) {
                        marker = '<span style="color:#F44336">●</span>' // 마감일 지남: 빨간색
                    } else {
                        marker = '<span style="color:#FF9800">●</span>' // 진행중: 주황색
                    }
                } else {
                    marker = '<span style="color:#999">●</span>' // 예정: 회색
                }
            } else {
                // 진행 중: 빈 동그라미
                marker = '○'
            }
        }

        weekTable += \` \${marker} |\`
    }
    weekTable += '\\n'
}

dv.paragraph(weekTable)

if (weekTasks.length === 0) {
    dv.paragraph('_지난주 작업이 없습니다._')
}
\`\`\`
### 금주 (현재)
\`\`\`dataviewjs
const files = app.vault.getMarkdownFiles().filter(f => f.name === "Dashboard.md")
const tasks = []

for (let file of files) {
    const content = await app.vault.read(file)
    const lines = content.split('\\n')
    const projectName = file.parent.name

    let currentSection = ''
    for (let line of lines) {
        if (line.startsWith('## ')) {
            currentSection = line.replace('## ', '').trim()
        }

        const dateMatch = line.match(/@\\{(\\d{4}-\\d{2}-\\d{2})\\}/)
        if (dateMatch && line.includes('- [ ]')) {
            const taskText = line.replace(/- \\[ \\]/, '').replace(/@\\{\\d{4}-\\d{2}-\\d{2}\\}/, '').trim()
            const isCompleted = currentSection === 'Completed'
            const isInProgress = currentSection === 'In-Progress'

            tasks.push({
                date: dateMatch[1],
                project: projectName,
                task: taskText,
                status: currentSection,
                completed: isCompleted,
                inProgress: isInProgress
            })
        }
    }
}

// 이번주 범위 계산 (월요일 시작)
const today = new Date()
const dayOfWeek = today.getDay()
const thisMonday = new Date(today)
// 일요일(0)이면 -6, 월요일(1)이면 0, 화요일(2)이면 -1...
thisMonday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
const thisSunday = new Date(thisMonday)
thisSunday.setDate(thisMonday.getDate() + 6)

// 작업별로 데이터 수집
const taskMap = {}
for (let task of tasks) {
    const taskDeadline = new Date(task.date)
    const taskKey = \`\${task.project}|||\${task.task}\`

    if (!taskMap[taskKey]) {
        taskMap[taskKey] = {
            project: task.project,
            task: task.task,
            deadline: task.date,
            deadlineDate: taskDeadline,
            inProgress: task.inProgress,
            completed: task.completed,
            dates: {}
        }
    }

    // In Progress 작업: 이번주 시작일부터 마감일까지 표시 (마감일이 이번주 이후여도 OK)
    if (task.inProgress && taskDeadline >= thisMonday) {
        // 마감일 시간 제거 (날짜 비교용)
        taskDeadline.setHours(0, 0, 0, 0)

        for (let i = 0; i < 7; i++) {
            const currentDate = new Date(thisMonday)
            currentDate.setDate(thisMonday.getDate() + i)
            currentDate.setHours(0, 0, 0, 0) // 시간 제거
            const currentDateStr = \`\${currentDate.getFullYear()}-\${String(currentDate.getMonth() + 1).padStart(2, '0')}-\${String(currentDate.getDate()).padStart(2, '0')}\`

            // 이번주에 속하고 마감일 이전인 날짜에 표시
            if (currentDate <= taskDeadline && currentDate <= thisSunday) {
                // 마감일인지 확인 (날짜 비교)
                const isDeadline = (currentDate.getFullYear() === taskDeadline.getFullYear() &&
                                   currentDate.getMonth() === taskDeadline.getMonth() &&
                                   currentDate.getDate() === taskDeadline.getDate())
                taskMap[taskKey].dates[currentDateStr] = isDeadline ? 'deadline' : 'progress'
            }
        }
    } else if (taskDeadline >= thisMonday && taskDeadline <= thisSunday) {
        // 다른 작업: 마감일에만 표시
        taskMap[taskKey].dates[task.date] = 'deadline'
    }
}

const weekTasks = Object.values(taskMap).filter(t => Object.keys(t.dates).length > 0)

// 주간 테이블 생성 (작업별 행)
const dayNames = ['월', '화', '수', '목', '금', '토', '일']

// 헤더 행: 요일
let weekTable = '| 요일 |'
for (let i = 0; i < 7; i++) {
    const date = new Date(thisMonday)
    date.setDate(thisMonday.getDate() + i)
    const isToday = (date.getFullYear() === today.getFullYear() &&
                     date.getMonth() === today.getMonth() &&
                     date.getDate() === today.getDate())

    let dayCell = dayNames[i]
    if (isToday) dayCell = \`🔵 **\${dayNames[i]}**\`

    weekTable += \` \${dayCell} |\`
}
weekTable += '\\n|'

// 구분선
for (let i = 0; i < 8; i++) {
    weekTable += '------|'
}
weekTable += '\\n'

// 날짜 행
weekTable += '| **날짜** |'
for (let i = 0; i < 7; i++) {
    const date = new Date(thisMonday)
    date.setDate(thisMonday.getDate() + i)
    weekTable += \` \${date.getMonth() + 1}/\${date.getDate()} |\`
}
weekTable += '\\n'

// 작업별 행
for (let taskInfo of weekTasks) {
    weekTable += \`| **[\${taskInfo.project}](\${taskInfo.project}/Dashboard.md)**<br>\${taskInfo.task} |\`

    for (let i = 0; i < 7; i++) {
        const date = new Date(thisMonday)
        date.setDate(thisMonday.getDate() + i)
        const dateStr = \`\${date.getFullYear()}-\${String(date.getMonth() + 1).padStart(2, '0')}-\${String(date.getDate()).padStart(2, '0')}\`

        let marker = ''
        if (taskInfo.dates[dateStr]) {
            if (taskInfo.dates[dateStr] === 'deadline') {
                // 마감일: 색깔 있는 동그라미
                const deadlineDate = new Date(taskInfo.deadline)
                deadlineDate.setHours(0, 0, 0, 0)
                const todayDate = new Date()
                todayDate.setHours(0, 0, 0, 0)
                const isOverdue = deadlineDate < todayDate

                if (taskInfo.completed) {
                    // 완료된 작업: 마감일 지났어도 표시 안함
                    if (!isOverdue) {
                        marker = '<span style="color:#4CAF50">●</span>' // 완료: 초록색
                    }
                } else if (taskInfo.inProgress) {
                    if (isOverdue) {
                        marker = '<span style="color:#F44336">●</span>' // 마감일 지남: 빨간색
                    } else {
                        marker = '<span style="color:#FF9800">●</span>' // 진행중: 주황색
                    }
                } else {
                    marker = '<span style="color:#999">●</span>' // 예정: 회색
                }
            } else {
                // 진행 중: 빈 동그라미
                marker = '○'
            }
        }

        weekTable += \` \${marker} |\`
    }
    weekTable += '\\n'
}

dv.paragraph(weekTable)

if (weekTasks.length === 0) {
    dv.paragraph('_이번주 작업이 없습니다._')
}
\`\`\`
### 차주
\`\`\`dataviewjs
const files = app.vault.getMarkdownFiles().filter(f => f.name === "Dashboard.md")
const tasks = []

for (let file of files) {
    const content = await app.vault.read(file)
    const lines = content.split('\\n')
    const projectName = file.parent.name

    let currentSection = ''
    for (let line of lines) {
        if (line.startsWith('## ')) {
            currentSection = line.replace('## ', '').trim()
        }

        const dateMatch = line.match(/@\\{(\\d{4}-\\d{2}-\\d{2})\\}/)
        if (dateMatch && line.includes('- [ ]')) {
            const taskText = line.replace(/- \\[ \\]/, '').replace(/@\\{\\d{4}-\\d{2}-\\d{2}\\}/, '').trim()
            const isCompleted = currentSection === 'Completed'
            const isInProgress = currentSection === 'In-Progress'

            tasks.push({
                date: dateMatch[1],
                project: projectName,
                task: taskText,
                status: currentSection,
                completed: isCompleted,
                inProgress: isInProgress
            })
        }
    }
}

// 다음주 범위 계산 (월요일 시작)
const today = new Date()
const dayOfWeek = today.getDay()
const nextMonday = new Date(today)
nextMonday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) + 7)
const nextSunday = new Date(nextMonday)
nextSunday.setDate(nextMonday.getDate() + 6)

// 작업별로 데이터 수집
const taskMap = {}
for (let task of tasks) {
    const taskDeadline = new Date(task.date)
    const taskKey = \`\${task.project}|||\${task.task}\`

    if (!taskMap[taskKey]) {
        taskMap[taskKey] = {
            project: task.project,
            task: task.task,
            deadline: task.date,
            deadlineDate: taskDeadline,
            inProgress: task.inProgress,
            completed: task.completed,
            dates: {}
        }
    }

    // In Progress 작업: 다음주 시작일부터 마감일까지 표시
    if (task.inProgress && taskDeadline >= nextMonday) {
        // 마감일 시간 제거 (날짜 비교용)
        taskDeadline.setHours(0, 0, 0, 0)

        for (let i = 0; i < 7; i++) {
            const currentDate = new Date(nextMonday)
            currentDate.setDate(nextMonday.getDate() + i)
            currentDate.setHours(0, 0, 0, 0) // 시간 제거
            const currentDateStr = \`\${currentDate.getFullYear()}-\${String(currentDate.getMonth() + 1).padStart(2, '0')}-\${String(currentDate.getDate()).padStart(2, '0')}\`

            if (currentDate <= taskDeadline && currentDate <= nextSunday) {
                // 마감일인지 확인 (날짜 비교)
                const isDeadline = (currentDate.getFullYear() === taskDeadline.getFullYear() &&
                                   currentDate.getMonth() === taskDeadline.getMonth() &&
                                   currentDate.getDate() === taskDeadline.getDate())
                taskMap[taskKey].dates[currentDateStr] = isDeadline ? 'deadline' : 'progress'
            }
        }
    } else if (taskDeadline >= nextMonday && taskDeadline <= nextSunday) {
        // 다른 작업: 마감일에만 표시
        taskMap[taskKey].dates[task.date] = 'deadline'
    }
}

const weekTasks = Object.values(taskMap).filter(t => Object.keys(t.dates).length > 0)

// 주간 테이블 생성 (작업별 행)
const dayNames = ['월', '화', '수', '목', '금', '토', '일']

// 헤더 행: 요일
let weekTable = '| 요일 |'
for (let i = 0; i < 7; i++) {
    weekTable += \` \${dayNames[i]} |\`
}
weekTable += '\\n|'

// 구분선
for (let i = 0; i < 8; i++) {
    weekTable += '------|'
}
weekTable += '\\n'

// 날짜 행
weekTable += '| **날짜** |'
for (let i = 0; i < 7; i++) {
    const date = new Date(nextMonday)
    date.setDate(nextMonday.getDate() + i)
    weekTable += \` \${date.getMonth() + 1}/\${date.getDate()} |\`
}
weekTable += '\\n'

// 작업별 행
for (let taskInfo of weekTasks) {
    weekTable += \`| **[\${taskInfo.project}](\${taskInfo.project}/Dashboard.md)**<br>\${taskInfo.task} |\`

    for (let i = 0; i < 7; i++) {
        const date = new Date(nextMonday)
        date.setDate(nextMonday.getDate() + i)
        const dateStr = \`\${date.getFullYear()}-\${String(date.getMonth() + 1).padStart(2, '0')}-\${String(date.getDate()).padStart(2, '0')}\`

        let marker = ''
        if (taskInfo.dates[dateStr]) {
            if (taskInfo.dates[dateStr] === 'deadline') {
                // 마감일: 색깔 있는 동그라미
                const deadlineDate = new Date(taskInfo.deadline)
                deadlineDate.setHours(0, 0, 0, 0)
                const todayDate = new Date()
                todayDate.setHours(0, 0, 0, 0)
                const isOverdue = deadlineDate < todayDate

                if (taskInfo.completed) {
                    // 완료된 작업: 마감일 지났어도 표시 안함
                    if (!isOverdue) {
                        marker = '<span style="color:#4CAF50">●</span>' // 완료: 초록색
                    }
                } else if (taskInfo.inProgress) {
                    if (isOverdue) {
                        marker = '<span style="color:#F44336">●</span>' // 마감일 지남: 빨간색
                    } else {
                        marker = '<span style="color:#FF9800">●</span>' // 진행중: 주황색
                    }
                } else {
                    marker = '<span style="color:#999">●</span>' // 예정: 회색
                }
            } else {
                // 진행 중: 빈 동그라미
                marker = '○'
            }
        }

        weekTable += \` \${marker} |\`
    }
    weekTable += '\\n'
}

dv.paragraph(weekTable)

if (weekTasks.length === 0) {
    dv.paragraph('_다음주 작업이 없습니다._')
}
\`\`\`


## 마감 예정 작업 (미완료)

\`\`\`dataviewjs
const files = app.vault.getMarkdownFiles().filter(f => f.name === "Dashboard.md")
const tasks = []

for (let file of files) {
    const content = await app.vault.read(file)
    const lines = content.split('\\n')
    const projectName = file.parent.name

    let currentSection = ''
    for (let line of lines) {
        if (line.startsWith('## ')) {
            currentSection = line.replace('## ', '').trim()
        }

        const dateMatch = line.match(/@\\{(\\d{4}-\\d{2}-\\d{2})\\}/)
        if (dateMatch && line.includes('- [ ]') && currentSection !== 'Completed') {
            const taskText = line.replace(/- \\[ \\]/, '').replace(/@\\{\\d{4}-\\d{2}-\\d{2}\\}/, '').trim()
            tasks.push({
                date: dateMatch[1],
                project: projectName,
                section: currentSection,
                task: taskText
            })
        }
    }
}

// 날짜순으로 정렬
tasks.sort((a, b) => a.date.localeCompare(b.date))

// 테이블로 표시
if (tasks.length === 0) {
    dv.paragraph('⚠️ 마감일이 설정된 미완료 작업이 없습니다.')
} else {
    dv.table(
        ["마감일", "프로젝트", "상태", "작업"],
        tasks.map(t => [t.date, t.project, t.section, t.task])
    )
}
\`\`\`

---

## 완료된 작업 (마감일 기록)

\`\`\`dataviewjs
const files = app.vault.getMarkdownFiles().filter(f => f.name === "Dashboard.md")
const tasks = []

for (let file of files) {
    const content = await app.vault.read(file)
    const lines = content.split('\\n')
    const projectName = file.parent.name

    let currentSection = ''
    for (let line of lines) {
        if (line.startsWith('## ')) {
            currentSection = line.replace('## ', '').trim()
        }

        const dateMatch = line.match(/@\\{(\\d{4}-\\d{2}-\\d{2})\\}/)
        if (dateMatch && line.includes('- [ ]') && currentSection === 'Completed') {
            const taskText = line.replace(/- \\[ \\]/, '').replace(/@\\{\\d{4}-\\d{2}-\\d{2}\\}/, '').trim()
            tasks.push({
                date: dateMatch[1],
                project: projectName,
                task: taskText
            })
        }
    }
}

// 날짜 역순으로 정렬 (최근 완료한 것부터)
tasks.sort((a, b) => b.date.localeCompare(a.date))

// 테이블로 표시
if (tasks.length === 0) {
    dv.paragraph('⚠️ 완료된 작업이 없습니다.')
} else {
    dv.table(
        ["마감일", "프로젝트", "작업"],
        tasks.map(t => [t.date, t.project, t.task])
    )
}
\`\`\`

---
## 통계

\`\`\`dataviewjs
const files = app.vault.getMarkdownFiles().filter(f => f.name === "Dashboard.md")
let totalTasks = 0
let completedTasks = 0
let upcomingTasks = 0

for (let file of files) {
    const content = await app.vault.read(file)
    const lines = content.split('\\n')

    let inCompleted = false
    for (let line of lines) {
        if (line.startsWith('## Completed')) {
            inCompleted = true
        } else if (line.startsWith('## ')) {
            inCompleted = false
        }

        if (line.match(/@\\{(\\d{4}-\\d{2}-\\d{2})\\}/) && line.includes('- [ ]')) {
            totalTasks++
            if (inCompleted) {
                completedTasks++
            } else {
                upcomingTasks++
            }
        }
    }
}

dv.paragraph(\`📌 **전체 마감일 작업**: \${totalTasks}개\`)
dv.paragraph(\`🔄 **진행 중/예정**: \${upcomingTasks}개\`)
dv.paragraph(\`✅ **완료됨**: \${completedTasks}개\`)

if (totalTasks > 0) {
    const completeRate = (completedTasks / totalTasks * 100).toFixed(1)
    dv.paragraph(\`📈 **완료율**: \${completeRate}%\`)
}
\`\`\`
`;

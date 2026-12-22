// Checks that the planning board agrees with itself:
//  - every task has one known status and an ID that matches its epic
//  - each epic header ("N of M done") matches its tasks
//  - BACKLOG.md rows and totals match the epic files
// Usage: node scripts/planning-check.mjs   (exit 1 and a list of problems when something drifts)
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'planning');
const STATUSES = ['TODO', 'IN PROGRESS', 'BLOCKED', 'IN REVIEW', 'DONE', 'CANCELLED'];

export function parseEpic(file, text) {
	const epic = file.slice(0, 3); // E01
	const number = Number(epic.slice(1));
	const tasks = [];
	const problems = [];
	const headers = [...text.matchAll(/^### (AB-\d+) · (.+)$/gm)];
	for (const [i, h] of headers.entries()) {
		const start = h.index + h[0].length;
		const end = i + 1 < headers.length ? headers[i + 1].index : text.length;
		const body = text.slice(start, end);
		const id = h[1];
		const status = /\*\*Status:\*\*\s*([A-Z ]+?)\s*(?:·|$)/m.exec(body)?.[1];
		if (!status || !STATUSES.includes(status)) {
			problems.push(`${file}: ${id} has no valid status (found "${status ?? 'none'}")`);
		}
		// Epic digit first: E01 -> AB-1nn, E10 -> AB-10nn. E00 decision tasks use AB-0nn.
		const idDigits = id.slice(3);
		const expectedPrefix = number === 0 ? '0' : String(number);
		if (!idDigits.startsWith(expectedPrefix) || idDigits.length !== expectedPrefix.length + 2) {
			problems.push(`${file}: ${id} does not match epic ${epic}`);
		}
		tasks.push({ id, status: status ?? 'UNKNOWN' });
	}
	const ids = tasks.map((t) => t.id);
	for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) {
		problems.push(`${file}: ${id} appears more than once`);
	}
	const header = /\*\*Status:\*\*\s*(\d+) of (\d+) done/.exec(text);
	const done = tasks.filter((t) => t.status === 'DONE').length;
	if (!header) {
		problems.push(`${file}: header "N of M done" is missing`);
	} else if (Number(header[1]) !== done || Number(header[2]) !== tasks.length) {
		problems.push(`${file}: header says ${header[1]} of ${header[2]} done, tasks say ${done} of ${tasks.length}`);
	}
	return { epic, name: /^# E\d+ · (.+)$/m.exec(text)?.[1] ?? '', tasks, problems };
}

function parseBacklog(text) {
	const rows = {};
	for (const m of text.matchAll(/^\| (E\d{2}) \| .+? \| (\d+) \| (\d+) \| (\d+)/gm)) {
		rows[m[1]] = { tasks: Number(m[2]), done: Number(m[3]), open: Number(m[4]) };
	}
	const total = /\*\*Total:\*\* (\d+) tasks/.exec(text);
	const counts = {
		done: /\*\*Done:\*\* (\d+)/.exec(text),
		inProgress: /\*\*In progress:\*\* (\d+)/.exec(text),
		inReview: /\*\*In review:\*\* (\d+)/.exec(text),
		todo: /\*\*Todo:\*\* (\d+)/.exec(text)
	};
	return { rows, total: total && Number(total[1]), counts };
}

export function check(rootDir = root) {
	const problems = [];
	const epicFiles = readdirSync(join(rootDir, 'epics')).filter((f) => /^E\d{2}-.*\.md$/.test(f)).sort();
	const parsed = epicFiles.map((f) => parseEpic(f, readFileSync(join(rootDir, 'epics', f), 'utf8')));
	problems.push(...parsed.flatMap((p) => p.problems));

	const backlog = parseBacklog(readFileSync(join(rootDir, 'BACKLOG.md'), 'utf8'));
	const allTasks = parsed.flatMap((p) => p.tasks);
	for (const p of parsed) {
		const row = backlog.rows[p.epic];
		if (!row) {
			problems.push(`BACKLOG.md: no row for ${p.epic}`);
			continue;
		}
		const done = p.tasks.filter((t) => t.status === 'DONE').length;
		const open = p.tasks.length - done;
		if (row.tasks !== p.tasks.length) problems.push(`BACKLOG.md: ${p.epic} says ${row.tasks} tasks, file has ${p.tasks.length}`);
		if (row.done !== done) problems.push(`BACKLOG.md: ${p.epic} says ${row.done} done, file has ${done}`);
		if (row.open !== open) problems.push(`BACKLOG.md: ${p.epic} says ${row.open} open, file has ${open}`);
	}
	const count = (status) => allTasks.filter((t) => t.status === status).length;
	if (backlog.total !== allTasks.length) problems.push(`BACKLOG.md: total ${backlog.total}, files have ${allTasks.length}`);
	const expected = {
		done: count('DONE'),
		inProgress: count('IN PROGRESS'),
		inReview: count('IN REVIEW'),
		todo: count('TODO')
	};
	for (const [key, value] of Object.entries(expected)) {
		const shown = backlog.counts[key] && Number(backlog.counts[key][1]);
		if (shown !== value) problems.push(`BACKLOG.md: ${key} shown ${shown ?? 'missing'}, files have ${value}`);
	}
	return { problems, tasks: allTasks.length, epics: parsed.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const { problems, tasks, epics } = check();
	if (problems.length > 0) {
		console.error(`Planning board has ${problems.length} problem(s):`);
		for (const p of problems) console.error(`  - ${p}`);
		process.exit(1);
	}
	console.log(`Planning board OK: ${tasks} tasks across ${epics} epics.`);
}

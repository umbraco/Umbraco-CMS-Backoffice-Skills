#!/usr/bin/env node
/**
 * Anchor drift check for the mocked-backoffice harness.
 *
 * patch-client.mjs injects external-example support into a stock Umbraco backoffice client by
 * exact find/replace on "anchor" snippets (see external-example-support.mjs). When upstream
 * refactors those lines (e.g. Umbraco-CMS #24149), the harness fails with "injection anchor
 * not found" — and nobody notices until a mocked suite runs against a newer client.
 *
 * This script catches that early. For each Umbraco-CMS ref it downloads ONLY the patched client
 * files from GitHub (no clone, no npm ci), runs the real apply + revert from patch-client.mjs in
 * a temp dir, and checks that:
 *   1. every overlay file was patched (or already supports external examples),
 *   2. index.ts ends up loading absolute paths via /@fs,
 *   3. revert restores every file byte-for-byte.
 *
 * Usage:
 *   node check-anchors.mjs --line 19                     # vNN/dev (if it exists) + latest release-NN.* stable & prerelease tags
 *   node check-anchors.mjs --ref release-19.0.0 --ref v18/dev
 *   node check-anchors.mjs --line 19 --advisory main     # advisory refs are reported but never fail the run
 *
 * Exit code: 0 = all required refs OK, 1 = a required ref failed, 2 = usage / network error.
 * Writes a Markdown table to $GITHUB_STEP_SUMMARY when set.
 */
import { execFileSync } from 'child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, appendFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { OVERLAY_FILES } from './external-example-support.mjs';
import { applyExternalExampleSupport, revertExternalExampleSupport } from './patch-client.mjs';

const REPO = 'umbraco/Umbraco-CMS';
const CLIENT_DIR = 'src/Umbraco.Web.UI.Client';

function parseArgs(argv) {
	const opts = { lines: [], refs: [], advisory: [] };
	for (let i = 0; i < argv.length; i++) {
		const [flag, value] = [argv[i], argv[i + 1]];
		if (!['--line', '--ref', '--advisory'].includes(flag) || !value) {
			throw new Error(`Unknown or incomplete argument: ${flag}`);
		}
		({ '--line': opts.lines, '--ref': opts.refs, '--advisory': opts.advisory })[flag].push(value);
		i++;
	}
	if (!opts.lines.length && !opts.refs.length && !opts.advisory.length) {
		throw new Error('Nothing to check — pass --line <major>, --ref <ref> and/or --advisory <ref>');
	}
	return opts;
}

// Compare "18.3.2" / "18.4.0-rc2" numerically; a prerelease sorts before its release.
function compareVersions(a, b) {
	const parse = (v) => {
		const [core, pre = ''] = v.split('-');
		return { nums: core.split('.').map(Number), pre };
	};
	const [x, y] = [parse(a), parse(b)];
	for (let i = 0; i < 3; i++) if (x.nums[i] !== y.nums[i]) return x.nums[i] - y.nums[i];
	if (x.pre === y.pre) return 0;
	if (!x.pre) return 1;
	if (!y.pre) return -1;
	return x.pre.localeCompare(y.pre, undefined, { numeric: true });
}

// For a major: its integration branch, the latest stable release tag, and the latest
// prerelease tag when it is newer than that stable (i.e. the upcoming minor).
function refsForLine(major) {
	const out = execFileSync('git', ['ls-remote', '--tags', `https://github.com/${REPO}`, `release-${major}.*`], {
		encoding: 'utf8',
	});
	const versions = [
		...new Set(
			out
				.split('\n')
				.map((l) => l.match(/refs\/tags\/release-(\d+\.\d+\.\d+(?:-[\w.]+)?)$/)?.[1])
				.filter(Boolean),
		),
	].sort(compareVersions);
	const stable = versions.filter((v) => !v.includes('-')).at(-1);
	const pre = versions.filter((v) => v.includes('-')).at(-1);
	// The newest major is developed on Umbraco-CMS `main` and has no vNN/dev branch until it
	// moves to maintenance, so only require vNN/dev when it exists (check `main` via --advisory).
	const devBranch = `v${major}/dev`;
	const hasDev = execFileSync('git', ['ls-remote', '--heads', `https://github.com/${REPO}`, devBranch], {
		encoding: 'utf8',
	}).trim();
	const refs = hasDev ? [devBranch] : [];
	if (stable) refs.push(`release-${stable}`);
	if (pre && (!stable || compareVersions(pre, stable) > 0)) refs.push(`release-${pre}`);
	return refs;
}

async function fetchClientFile(ref, file) {
	const url = `https://raw.githubusercontent.com/${REPO}/${ref}/${CLIENT_DIR}/${file}`;
	const res = await fetch(url);
	if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
	return res.text();
}

// Which variant/edit of an overlay entry matches the ORIGINAL file (for reporting only).
function describeMatch(entry, content) {
	if (entry.marker && content.includes(entry.marker)) return 'already supported';
	const edits = entry.edits ?? [entry];
	const names = edits.map((edit) => {
		if (!edit.variants) return content.includes(edit.find) ? 'ok' : null;
		return edit.variants.find((v) => content.includes(v.find))?.name ?? null;
	});
	if (names.includes(null)) return 'ANCHOR NOT FOUND';
	const named = names.filter((n) => n !== 'ok');
	return named.length ? named.join(', ') : 'ok';
}

async function checkRef(ref) {
	const dir = mkdtempSync(join(tmpdir(), 'mb-anchors-'));
	const result = { ref, ok: false, files: {}, error: '' };
	const originals = {};
	try {
		for (const { file } of OVERLAY_FILES) {
			originals[file] = await fetchClientFile(ref, file);
			mkdirSync(dirname(join(dir, file)), { recursive: true });
			writeFileSync(join(dir, file), originals[file]);
			result.files[file] = describeMatch(
				OVERLAY_FILES.find((e) => e.file === file),
				originals[file],
			);
		}

		// Run the real harness, muting its per-file logging.
		const log = console.log;
		console.log = () => {};
		try {
			applyExternalExampleSupport(dir);
			const indexTs = readFileSync(join(dir, 'index.ts'), 'utf8');
			if (!indexTs.includes('/@fs')) throw new Error('index.ts was not given /@fs support after apply');
			revertExternalExampleSupport(dir);
		} finally {
			console.log = log;
		}

		const drifted = Object.keys(originals).filter((f) => readFileSync(join(dir, f), 'utf8') !== originals[f]);
		if (drifted.length) throw new Error(`revert did not restore: ${drifted.join(', ')}`);
		result.ok = true;
	} catch (err) {
		result.error = err.message.split('\n')[0];
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
	return result;
}

async function main() {
	let opts;
	try {
		opts = parseArgs(process.argv.slice(2));
	} catch (err) {
		console.error(err.message);
		process.exit(2);
	}

	const required = [...new Set([...opts.lines.flatMap(refsForLine), ...opts.refs])];
	const advisory = opts.advisory.filter((r) => !required.includes(r));
	const results = [];
	for (const ref of required) results.push({ ...(await checkRef(ref)), advisory: false });
	for (const ref of advisory) results.push({ ...(await checkRef(ref)), advisory: true });

	const files = OVERLAY_FILES.map((e) => e.file);
	const rows = results.map((r) => {
		const status = r.ok ? '✅ ok' : r.advisory ? '⚠️ failed (advisory)' : '❌ FAILED';
		const cells = files.map((f) => r.files[f] ?? '—');
		return `| \`${r.ref}\`${r.advisory ? ' (advisory)' : ''} | ${status} | ${cells.join(' | ')} | ${r.error} |`;
	});
	const table = [
		`| Umbraco-CMS ref | Result | ${files.map((f) => `\`${f}\``).join(' | ')} | Error |`,
		`|---|---|${files.map(() => '---').join('|')}|---|`,
		...rows,
	].join('\n');

	console.log(table);
	if (process.env.GITHUB_STEP_SUMMARY) {
		appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Mocked-backoffice harness anchors\n\n${table}\n`);
	}

	const failed = results.filter((r) => !r.ok && !r.advisory);
	for (const r of results.filter((r) => !r.ok)) {
		// GitHub annotation so the failure shows on the run page without opening logs.
		const level = r.advisory ? 'warning' : 'error';
		console.log(`::${level} title=Harness anchor drift (${r.ref})::${r.error}`);
	}
	if (failed.length) {
		console.error(
			`\n${failed.length} required ref(s) failed. Update the anchors in external-example-support.mjs ` +
				`(add a variant rather than replacing the old anchor, so older clients keep working).`,
		);
		process.exit(1);
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(2);
});

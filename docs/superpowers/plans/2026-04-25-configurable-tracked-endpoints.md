# Configurable Tracked Endpoints Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hardcoded `TRACKING_API` filter with a user-configurable list of tracked endpoints stored in extension storage and managed from the Settings tab.

**Architecture:** `TRACKING_API` in `globals.ts` is updated to full URLs and serves only as the seed default. Two new storage functions (`getAllowedEndpoints`, `setAllowedEndpoints`) manage the persisted list. The `forwardRequest` background handler reads from storage instead of the hardcoded constant. `SettingsPanel.tsx` gains a "Tracked Endpoints" section with per-item delete and an add input that strips query params before saving.

**Tech Stack:** Plasmo (MV3), @plasmohq/storage, @plasmohq/storage/hook, React, TypeScript, Biome (lint/format), Tailwind CSS

> **Note:** No test framework exists in this project. Verification steps use `pnpm lint` and `pnpm build` instead of unit tests.

---

### Task 1: Update TRACKING_API to full URLs and add storage functions

**Files:**
- Modify: `src/lib/util/globals.ts`
- Modify: `src/lib/util/storage.ts`

- [ ] **Step 1: Update TRACKING_API values to full URLs**

Open `src/lib/util/globals.ts` and replace the `TRACKING_API` array with full `https://` URLs (required for the new `origin + pathname` exact-match logic):

```ts
export const TRACKING_API = [
	"https://csfloat.com/api/v1/listings",
	"https://cs.money/2.0/market/sell-orders",
	"https://cs.money/5.0/load_bots_inventory/730",
	"https://buff.163.com/api/market/goods",
	"https://aim.market/v1/api/graphql",
];
```

- [ ] **Step 2: Add storage functions to storage.ts**

Add the `TRACKING_API` import at the top of `src/lib/util/storage.ts` (after the existing `Storage` import line):

```ts
import { TRACKING_API } from "@/lib/util/globals";
```

Then append these two functions at the end of `src/lib/util/storage.ts`:

```ts
export async function getAllowedEndpoints(): Promise<string[]> {
	const stored = await storage.get<string[]>("allowedEndpoints");
	if (stored === undefined) {
		await storage.set("allowedEndpoints", TRACKING_API);
		return TRACKING_API;
	}
	return stored;
}

export async function setAllowedEndpoints(list: string[]): Promise<void> {
	await storage.set("allowedEndpoints", list);
}
```

`getAllowedEndpoints` seeds the storage with `TRACKING_API` on first run (when the key is absent), so the background worker and UI always see consistent defaults without requiring the user to configure anything upfront.

- [ ] **Step 3: Run lint**

```bash
pnpm lint
```

Expected: exits with no errors.

- [ ] **Step 4: Commit**

```bash
git add src/lib/util/globals.ts src/lib/util/storage.ts
git commit -m "feat: add getAllowedEndpoints/setAllowedEndpoints with TRACKING_API seed"
```

---

### Task 2: Update forwardRequest.ts to use storage-backed endpoint list

**Files:**
- Modify: `src/background/messages/forwardRequest.ts`

- [ ] **Step 1: Update imports**

In `src/background/messages/forwardRequest.ts`:

Remove the `TRACKING_API` import:
```ts
// Delete this line:
import { TRACKING_API } from "@/lib/util/globals";
```

Update the storage import to include `getAllowedEndpoints`:
```ts
import { appendLogEntry, getApiKey, getAllowedEndpoints, getHost } from "@/lib/util/storage";
```

- [ ] **Step 2: Replace the TRACKING_API check with exact-path matching**

Find and replace the existing block that reads:

```ts
if (!TRACKING_API.some((url) => body.data.url.includes(url))) {
	// Log failures are non-fatal; never block the response path
	await appendLogEntry({
		...baseEntry,
		forwarded: false,
		skipped: true,
	}).catch(() => {});
	res.send({ success: false, error: "Not an allowed URL" });
	return;
}
```

Replace it with:

```ts
let interceptedPath: string;
try {
	const parsed = new URL(body.data.url);
	interceptedPath = `${parsed.origin}${parsed.pathname}`;
} catch {
	await appendLogEntry({
		...baseEntry,
		forwarded: false,
		skipped: true,
	}).catch(() => {});
	res.send({ success: false, error: "Invalid URL" });
	return;
}

const allowed = await getAllowedEndpoints();
if (!allowed.some((endpoint) => interceptedPath === endpoint)) {
	await appendLogEntry({
		...baseEntry,
		forwarded: false,
		skipped: true,
	}).catch(() => {});
	res.send({ success: false, error: "Not an allowed URL" });
	return;
}
```

This strips query params and hash from the intercepted URL (`new URL` gives us `origin` and `pathname` separately), then compares the result exactly against each configured endpoint. An empty `allowed` list means all requests are skipped.

- [ ] **Step 3: Run lint**

```bash
pnpm lint
```

Expected: exits with no errors.

- [ ] **Step 4: Commit**

```bash
git add src/background/messages/forwardRequest.ts
git commit -m "feat: use storage-backed endpoint allowlist in forwardRequest"
```

---

### Task 3: Add Tracked Endpoints UI to SettingsPanel

**Files:**
- Modify: `src/components/SettingsPanel.tsx`

- [ ] **Step 1: Add TRACKING_API import**

At the top of `src/components/SettingsPanel.tsx`, add:

```ts
import { TRACKING_API } from "@/lib/util/globals";
```

- [ ] **Step 2: Add state for allowedEndpoints and endpointDraft**

Inside the `SettingsPanel` component, after the existing `useId` and `useState` calls, add:

```ts
const endpointInputId = useId();
const [allowedEndpoints, setStoredEndpoints] = useStorage<string[]>(
	"allowedEndpoints",
	TRACKING_API,
);
const [endpointDraft, setEndpointDraft] = useState("");
```

`useStorage` reads from `@plasmohq/storage` reactively. The second argument (`TRACKING_API`) is the in-memory default shown when the key isn't in storage yet — it does not persist automatically. The background handler's `getAllowedEndpoints()` handles persistence on first request.

- [ ] **Step 3: Add addEndpoint and deleteEndpoint handlers**

After the existing `saveApiKey` function, add:

```ts
async function addEndpoint() {
	const trimmed = endpointDraft.trim();
	let clean: string;
	try {
		const parsed = new URL(trimmed);
		clean = `${parsed.origin}${parsed.pathname}`;
	} catch {
		return;
	}
	const current = allowedEndpoints ?? [];
	if (current.includes(clean)) return;
	await setStoredEndpoints([...current, clean]);
	setEndpointDraft("");
}

async function deleteEndpoint(endpoint: string) {
	const current = allowedEndpoints ?? [];
	await setStoredEndpoints(current.filter((e) => e !== endpoint));
}
```

`addEndpoint` strips query params and hash via `new URL` before saving — the stored value is always a clean `origin + pathname`. Duplicates are silently ignored.

- [ ] **Step 4: Add the Tracked Endpoints section to the JSX**

Add this block after the closing `</div>` of the "API Key" section and before the "Connection status" block:

```tsx
{/* Tracked Endpoints */}
<div className="mb-7">
	<label
		htmlFor={endpointInputId}
		className="block text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2"
	>
		Tracked Endpoints
	</label>
	<div className="mb-2 rounded border border-gray-600 bg-gray-800 divide-y divide-gray-700 max-h-48 overflow-y-auto">
		{(allowedEndpoints ?? []).length === 0 ? (
			<p className="px-3 py-2 text-xs text-gray-500 italic">
				No endpoints configured
			</p>
		) : (
			(allowedEndpoints ?? []).map((endpoint) => (
				<div key={endpoint} className="flex items-center gap-2 px-3 py-1.5">
					<span className="flex-1 text-xs font-mono text-gray-200 truncate">
						{endpoint}
					</span>
					<button
						type="button"
						className="flex-shrink-0 text-gray-500 hover:text-red-400 text-sm leading-none"
						onClick={() => deleteEndpoint(endpoint)}
						aria-label={`Remove ${endpoint}`}
					>
						×
					</button>
				</div>
			))
		)}
	</div>
	<div className="flex gap-2">
		<input
			id={endpointInputId}
			type="url"
			className="flex-1 rounded border border-gray-600 bg-gray-800 px-3 py-2 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-500"
			value={endpointDraft}
			onChange={(e) => setEndpointDraft(e.target.value)}
			onKeyDown={(e) => {
				if (e.key === "Enter") addEndpoint();
			}}
			placeholder="https://example.com/api/endpoint"
		/>
		<button
			type="button"
			className="rounded bg-purple-500 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-purple-400 disabled:opacity-40 disabled:cursor-not-allowed"
			onClick={addEndpoint}
			disabled={!endpointDraft.trim()}
		>
			Add
		</button>
	</div>
	<p className="mt-1.5 text-xs text-gray-500">
		Matched against{" "}
		<code className="text-blue-400">origin + pathname</code> of intercepted
		URLs (query params ignored)
	</p>
</div>
```

- [ ] **Step 5: Run format then lint**

```bash
pnpm format
pnpm lint
```

Expected: both exit with no errors.

- [ ] **Step 6: Commit**

```bash
git add src/components/SettingsPanel.tsx
git commit -m "feat: add Tracked Endpoints section to SettingsPanel"
```

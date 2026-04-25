export function matchesEndpoint(path: string, pattern: string): boolean {
	const regex = new RegExp(
		`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+")}$`,
	);

	console.log(regex)
	return regex.test(path);
}

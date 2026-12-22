// Startup check for required environment variables. Lists every missing name at once,
// so one run shows the whole fix. Pure: takes the env object as an argument.
export function requireEnv(names, env = process.env) {
	const missing = names.filter((name) => !env[name]);
	if (missing.length > 0) {
		throw new Error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`);
	}
	return Object.fromEntries(names.map((name) => [name, env[name]]));
}

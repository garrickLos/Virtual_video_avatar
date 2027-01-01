export function read_json(jsonfile: Record<any, any>, jsonitem: string): string {
	try {
		const json = jsonfile as unknown as Record<string, string>;
		return json[jsonitem] ?? "";
	} catch (err) {
		console.error(err);
		return "";
	}
}

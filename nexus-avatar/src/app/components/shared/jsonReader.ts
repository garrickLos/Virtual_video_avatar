import iconJson from "../../../assets/icons.json";

export function read_json(jsonitem: string): string {
  try {
    const json = iconJson as unknown as Record<string, string>;
    return json[jsonitem] ?? "";
  } catch (err) {
    console.error(err);
    return "";
  }
}

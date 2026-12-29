// @ts-ignore -- icons.json is bundled as an application asset but is outside tsconfig.app.json's include list
import iconJson from "../../../assets/icons.json";

export function read_json(jsonitem: string): string {
    try {
        const json = iconJson as unknown as Record<string, string>;
        return json[jsonitem] ?? '';
        
    } catch (err) {
        console.error(err);
        return '';
    }
}
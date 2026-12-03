import { invoke } from "@tauri-apps/api/core";
import { load, Store } from "@tauri-apps/plugin-store";
import { join } from "@tauri-apps/api/path";

export class tauriStore {
    private store!: Store;
    private ready: Promise<void>;

    constructor() {
        this.ready = this.init();
    }

    async init() {
        const installDir = await invoke<string>("app_install_dir");
        const storePath = await join(installDir, "storage", "character-store.json");
        this.store = await load(storePath, { autoSave: false });
    }

    async setStoreItem(key: string, value: any) {
        await this.ready;
        await this.store.set(key, { value: value });
        await this.store.save();
    }

    async getStoreItem(key: string): Promise<{ value: any } | undefined> {
        await this.ready;
        return await this.store.get<{ value: any }>(key);
    }

    async keyStoreChange(
        key: string,
        callback: (value: { value: any } | undefined) => void,
    ) {
        await this.ready;
        return await this.store.onKeyChange<{ value: any }>(key, callback);
    }

    async fillStore(): Promise<void> {
        await this.ready;

        const defaults: Record<string, unknown> = {
            head_picture: "../assets/Default_character/Default-head.png",
            body_picture: "../assets/Default_character/Default-body.png",
            background_color: "rgb(0, 255, 0)",
            background_color_shortcuts: [{ color: "#00ff00" }, { color: "#ff0000" }, { color: "#0000ff" }],
            character_scale_input: 1,
            rotation_marker_active: true,
            rotation_marker_posX: 0.5,
            rotation_marker_posY: 0.54,
        };

        for (const [key, value] of Object.entries(defaults)) {
            if (await this.store.get(key) === undefined) {
                await this.store.set(key, { value });
            }
        }

        await this.store.save();
    }
}
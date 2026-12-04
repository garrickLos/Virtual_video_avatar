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

        const configInfo = await this.readConfig();

        console.log(configInfo)

        const defaults: Record<string, unknown> = { ...configInfo };

        for (const [key, value] of Object.entries(defaults)) {
            if (await this.store.get(key) === undefined) {
                await this.store.set(key, { value });
            }
        }

        await this.store.save();
    }

    async readConfig(): Promise<Record<string, any>> {
        const characterScreenJson: Record<string, any> = {};
        const response = await fetch("/assets/app_settings/app_settings.json");
        
        if (!response.ok) {
            throw new Error(`Config laden mislukt: ${response.status}`);
        }
        
        const config = await response.json() as Record<string, any>;
        // const keys = ["head_picture", "body_picture", "background_color"];

        // for (const key of keys) {
        //     characterScreenJson[key] = config[key];
        // }

        return config;
    }
}
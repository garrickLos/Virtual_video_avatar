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
        await this.store.set(key, {value: value});
    }

    async getStoreItem(key: string) {
        await this.ready;
        return await this.store.get<{ value: any}>(key);
    }
}
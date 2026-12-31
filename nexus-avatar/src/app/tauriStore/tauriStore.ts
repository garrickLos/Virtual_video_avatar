import { invoke } from "@tauri-apps/api/core";
import { join } from "@tauri-apps/api/path";
import { load, type Store } from "@tauri-apps/plugin-store";
import type { TauriStoreKey, TauriStoreValueMap } from "./tauriStoreTypes";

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

  async setStoreItem<K extends TauriStoreKey>(key: K, value: TauriStoreValueMap[K]) {
    await this.ready;
    await this.store.set(key, { value });
    await this.store.save();
  }

  async getStoreItem<K extends TauriStoreKey>(
    key: K,
  ): Promise<{ value: TauriStoreValueMap[K] } | undefined> {
    await this.ready;
    return await this.store.get<{ value: TauriStoreValueMap[K] }>(key);
  }

  async saveStoreItem() {
    await this.store.save();
  }

  async keyStoreChange<K extends TauriStoreKey>(
    key: K,
    callback: (value: { value: TauriStoreValueMap[K] } | undefined) => void,
  ) {
    await this.ready;
    return await this.store.onKeyChange<{ value: TauriStoreValueMap[K] }>(key, callback);
  }

  async fillStore(): Promise<void> {
    await this.ready;

    const configInfo = await this.readConfig();

    const defaults: Record<string, unknown> = { ...configInfo };

    for (const [key, value] of Object.entries(defaults)) {
      if ((await this.store.get(key)) === undefined) {
        await this.store.set(key, { value });
      }
    }

    this.saveStoreItem();
  }

  async readConfig(): Promise<Record<string, unknown>> {
    const response = await fetch("/assets/app_settings/app_settings.json");

    if (!response.ok) {
      throw new Error(`Config laden mislukt: ${response.status}`);
    }

    const config: unknown = await response.json();
    if (config === null || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("Config laden mislukt: de inhoud moet een JSON-object zijn.");
    }

    return config as Record<string, unknown>;
  }
}

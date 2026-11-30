import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";
import { appConfig } from "./app/app.config";
import { load } from "@tauri-apps/plugin-store";
import { invoke } from "@tauri-apps/api/core";
import { join } from "@tauri-apps/api/path";

// Create a new store or load the existing one,
// note that the options will be ignored if a `Store` with that path has already been created
const installDir = await invoke<string>("app_install_dir");
const storePath = await join(installDir, "storage", "character-store.json");
const character_store = await load(storePath, { autoSave: false });

console.log("Character store:", storePath);

await character_store.set('some-key', {value: 5});

const val = await character_store.get<{ value: number}>('some-key');

console.log(val);

await character_store.save();

bootstrapApplication(AppComponent, appConfig).catch((err) => {
  console.error(err);
});

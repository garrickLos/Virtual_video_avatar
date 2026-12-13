import { Component } from "@angular/core";
import { FoldButtonComponent } from "./components/foldButton.component";
import { FbCharacterSettings, FbGreenscreenSettings } from "./components/foldbuttonItems/_index";
import { tauriStore, tauriStore_items } from "./tauriStore/tauri_index";

const components_path: string = "./components"

@Component({
  selector: "app-settings-screen",
  imports: [
    FoldButtonComponent,
    FbGreenscreenSettings,
    FbCharacterSettings,
  ],
  templateUrl: "./window.settingsscreen.html",
  styleUrls: [
    "./window.characterscreen.css",
    "./window.settingsscreen.css",
    `${components_path}/foldButton.component.css`
  ],
})

export class SettingsScreenComponent {
  private store = new tauriStore();

  private get colorPicker_el(): HTMLInputElement | null {
    return document.getElementById("greenscreen-color-input") as HTMLInputElement | null;
  }

  private GreenScreen_color = async (): Promise<string> => {
    const item = await this.store.getStoreItem(tauriStore_items.background_color);
    return item?.value ?? "";
  }

  private characterScale = async (): Promise<number> => {
    const item = await this.store.getStoreItem(tauriStore_items.character_scale_input);
    return item?.value ?? 1;
  }

  private debugDotState = async (): Promise<boolean> => {
    const item = await this.store.getStoreItem(tauriStore_items.rotation_marker_active);
    return typeof item?.value === "boolean" ? item.value : false;
  }

  // private debugDotPosX = async (): Promise<number> => {
  //   const item = await this.store.getStoreItem("");
  // }

  constructor(){}

  ngAfterViewInit(): void {
    void this.SetElementScreen().catch((error: unknown) => {
      console.error("Could not initialize character screen:", error);
    });
  }

  ngOnDestroy(): void {
    this.GreenScreen_color?.();
    this.characterScale?.();
  }

  public async ChangedBackgroundColor_input(color: string): Promise<void> {
    await this.store.setStoreItem(tauriStore_items.background_color, color);
  }

  public async DefaultBackgroundColor(color: string): Promise<void> {
    this.colorPicker_el?.setAttribute("value", color);
    this.ChangedBackgroundColor_input(color);
  }

  public async CharacterScaling(scale: string): Promise<void> {
    await this.store.setStoreItem(tauriStore_items.character_scale_input, Number(scale));
  }

  public async DebugDotToggle(debugState: boolean): Promise<void> {
    await this.store.setStoreItem(tauriStore_items.rotation_marker_active, debugState);
  }

  private async SetElementScreen(): Promise<void> {

    const [GreenScreen_color, characterScale, debugDotState] = await Promise.all([
      this.GreenScreen_color(),
      this.characterScale(),
      this.debugDotState(),
    ]);

    document.getElementById("greenscreen-color-input")?.setAttribute("value", GreenScreen_color);
    document.getElementById("character_scaler_input")?.setAttribute("value", String(characterScale));
    const debugButton = document.getElementById("debugButton") as HTMLInputElement | null;
    if (debugButton) {
      debugButton.checked = debugDotState;
    }
  }
}

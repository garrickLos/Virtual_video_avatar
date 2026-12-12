import { Component } from "@angular/core";
import { FoldButtonComponent } from "./components/foldButton.component";
import { FbCharacterImagePath, FbCharacterScaling, FbDefaultColors, FbGreenscreenColors } from "./components/foldbuttonItems/_index";
import { tauriStore } from "./tauriStore/tauriStore";

const components_path: string = "./components"

@Component({
  selector: "app-settings-screen",
  imports: [
    FoldButtonComponent,
    FbDefaultColors,
    FbGreenscreenColors,
    FbCharacterScaling,
    FbCharacterImagePath,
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
  private unlistenBackgroundColor?: () => void;

  private get colorPicker_el(): HTMLInputElement | null {
    return document.getElementById("greenscreen-color-input") as HTMLInputElement | null;
  }

  private GreenScreen_color = async (): Promise<string> => {
    const item = await this.store.getStoreItem("background_color");
    return item?.value ?? "";
  }

  private characterScale = async (): Promise<number> => {
    const item = await this.store.getStoreItem("character_scale_input");
    return item?.value ?? 1;
  }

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
    await this.store.setStoreItem("background_color", color);
  }

  public async DefaultBackgroundColor(color: string): Promise<void> {
    this.colorPicker_el?.setAttribute("value", color);
    this.ChangedBackgroundColor_input(color);
  }

  public async CharacterScaling(scale: string): Promise<void> {
    await this.store.setStoreItem("character_scale_input", Number(scale));
  }

  private async SetElementScreen(): Promise<void> {

    const [GreenScreen_color, characterScale] = await Promise.all([
      this.GreenScreen_color(),
      this.characterScale()
    ]);

    document.getElementById("greenscreen-color-input")?.setAttribute("value", GreenScreen_color);
    document.getElementById("character_scaler_input")?.setAttribute("value", String(characterScale));
  }
}

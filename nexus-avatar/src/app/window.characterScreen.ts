import { AfterViewInit, Component, OnDestroy, signal } from "@angular/core";
import { ButtonComponent } from "./components/button.component";
import { talkingButtonComponent } from "./components/talking-button/talking-button.component";
import { openSpecificWindow } from "./window.characterScreen.components";
import { CircleCropRunner } from "./ImageCropper/CircleCropRunner";
import { tauriStore } from "./tauriStore/tauriStore";

interface character_art {
  head: string,
  body: string,
}

@Component({
  selector: "app-character-screen",
  imports: [ButtonComponent, talkingButtonComponent],
  templateUrl: "./window.characterscreen.html",
  styleUrl: "./window.characterscreen.css",
})
export class CharacterScreenComponent implements AfterViewInit, OnDestroy {
  private store = new tauriStore(); 
  private unlistenBackgroundColor?: () => void;
  private unlistedCharacterScale?: () => void;

  constructor(){}

  private background_color = async (): Promise<string> => {
    const item = await this.store.getStoreItem("background_color");
    return item?.value ?? "";
  }
  private characterArt = async (): Promise<character_art> => {
    const character_head = await this.store.getStoreItem("head_picture");
    const character_body = await this.store.getStoreItem("body_picture");

    return {
      head: character_head?.value?.toString() ?? "",
      body: character_body?.value?.toString() ?? "",
    };
  }

  private changed_background_color = async () => {
    return await this.store.keyStoreChange("background_color", (item) => {
      document.documentElement.style.setProperty(
        "--app-background", item?.value?.toString() ?? "",
      )
      document.documentElement.style.setProperty(
        "--greenscreen_color", item?.value?.toString() ?? "",
      );
    });
  }

  private changed_character_scale = async () => {
    return await this.store.keyStoreChange("character_scale_input", (item) => {
      const scale = this.normalizeCharacterScale(item?.value);
      document.documentElement.style.setProperty(
        "--character_scale", String(scale),
      )
      document.documentElement.style.setProperty(
        "--character_picture_scale", String(scale),
      );
    })
  }

  private characterScale = async () => {
    const characterScale = await this.store.getStoreItem("character_scale_input");

    return this.normalizeCharacterScale(characterScale?.value);
  }

  private normalizeCharacterScale(value: unknown): number {
    const scale = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(scale)) {
      return 1;
    }
    return Math.min(2, Math.max(0, scale));
  }

  private debugDot = async () => {
    const debugDotState = await this.store.getStoreItem("rotation_marker_active");
    return this.normalizeDebugDot(debugDotState?.value);
  }

  private normalizeDebugDot(value: unknown): boolean {
    const debugDot = typeof value === "boolean" ? value : Boolean(value);
    if (!debugDot === null || debugDot === undefined) {
      return false;
    }
    return debugDot;
  }

  ngAfterViewInit(): void {
    void this.SetElementsScreen().catch((error: unknown) => {
      console.error("Could not initialize character screen:", error);
    });
  }

  ngOnDestroy(): void {
    this.unlistenBackgroundColor?.();
    this.unlistedCharacterScale?.();
  }

  private async SetElementsScreen(): Promise<void> {
    this.unlistenBackgroundColor = await this.changed_background_color();
    this.unlistedCharacterScale = await this.changed_character_scale();

    const [backgroundColor, character, characterScale, debugDot] = await Promise.all([
      this.background_color(),
      this.characterArt(),
      this.characterScale(),
      this.debugDot(),
    ]);

    if (!character.head || !character.body) {
      throw new Error("Character image paths are missing from the store.");
    }

    document.documentElement.style.setProperty("--app-background", backgroundColor);
    document.documentElement.style.setProperty("--greenscreen_color", backgroundColor);

    document.getElementById("character_head")?.setAttribute("src", character.head);
    document.getElementById("character_body")?.setAttribute("src", character.body);
    new CircleCropRunner([".character-head", ".character-body"]);

    document.documentElement.style.setProperty("--character_scale", String(characterScale));
    document.documentElement.style.setProperty("--character_picture_scale", String(characterScale));
  }

  greetingMessage = signal("");
  settingsHidden = false;

  toggleSettingsVisibility(event: Event): void {
    this.settingsHidden = (event.target as HTMLInputElement).checked;
  }

  openSettingsWindow(event: Event): void {
    event.preventDefault();

    openSpecificWindow('settings-window', '/#/settings');
  }
}

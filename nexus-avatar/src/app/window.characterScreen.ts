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
  private unlistedDebugDot?: () => void;

  private static background_color_storeKey = "background_color";
  private static character_scale_storekey = "character_scale_input";
  private static character_debugDot_storekey = "rotation_marker_active";

  constructor(){}

  private background_color = async (): Promise<string> => {
    const item = await this.store.getStoreItem(CharacterScreenComponent.background_color_storeKey);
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
    return await this.store.keyStoreChange(CharacterScreenComponent.background_color_storeKey, (item) => {
      document.documentElement.style.setProperty(
        "--app-background", item?.value?.toString() ?? "",
      )
      document.documentElement.style.setProperty(
        "--greenscreen_color", item?.value?.toString() ?? "",
      );
    });
  }

  private changed_character_scale = async () => {
    return await this.store.keyStoreChange(CharacterScreenComponent.character_scale_storekey, (item) => {
      const scale = this.normalizeCharacterScale(item?.value);
      document.documentElement.style.setProperty(
        "--character_scale", String(scale),
      )
      document.documentElement.style.setProperty(
        "--character_picture_scale", String(scale),
      );
    })
  }

  private changed_debugDotToggle = async () => {
    return await this.store.keyStoreChange(CharacterScreenComponent.character_debugDot_storekey, (item) => {
      this.setDebugDotVisibility(this.normalizeDebugDot(item?.value));
    })
  }

  private characterScale = async () => {
    const characterScale = await this.store.getStoreItem(CharacterScreenComponent.character_scale_storekey);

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
    const debugDotState = await this.store.getStoreItem(CharacterScreenComponent.character_debugDot_storekey);
    return this.normalizeDebugDot(debugDotState?.value);
  }

  private normalizeDebugDot(value: unknown): boolean {
    return typeof value === "boolean" ? value : false;
  }

  private setDebugDotVisibility(isActive: boolean): void {
    document.documentElement.style.setProperty(
      "--debug-dot-visibility",
      isActive ? "visible" : "hidden",
    );
  }

  ngAfterViewInit(): void {
    void this.SetElementsScreen().catch((error: unknown) => {
      console.error("Could not initialize character screen:", error);
    });
  }

  ngOnDestroy(): void {
    this.unlistenBackgroundColor?.();
    this.unlistedCharacterScale?.();
    this.unlistedDebugDot?.();
  }

  private async SetElementsScreen(): Promise<void> {
    this.unlistenBackgroundColor = await this.changed_background_color();
    this.unlistedCharacterScale = await this.changed_character_scale();
    this.unlistedDebugDot = await this.changed_debugDotToggle();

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

    this.setDebugDotVisibility(debugDot);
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

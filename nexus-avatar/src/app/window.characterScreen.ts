import { AfterViewInit, Component, OnDestroy, signal } from "@angular/core";
import { ButtonComponent } from "./components/button.component";
import { talkingButtonComponent } from "./components/talking-button/talking-button.component";
import { openSpecificWindow } from "./window.characterScreen.components";
import { CircleCropRunner } from "./ImageCropper/CircleCropRunner";
import { tauriStore, tauriStore_items } from "./tauriStore/tauri_index";

interface character_art {
  head: string,
  body: string,
}

type DebugDotPositionAxis = "x" | "y";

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
  private unlistedDebugDotPosX?: () => void;
  private unlistedDebugDotPosY?: () => void;
  private unlistenHeadPicture?: () => void;
  private unlistenBodyPicture?: () => void;
  private characterArtUpdateQueue: Promise<void> = Promise.resolve();

  constructor(){}

  private background_color = async (): Promise<string> => {
    const item = await this.store.getStoreItem(tauriStore_items.background_color);
    return item?.value ?? "";
  }
  private characterArt = async (): Promise<character_art> => {
    const character_head = await this.store.getStoreItem(tauriStore_items.head_picture);
    const character_body = await this.store.getStoreItem(tauriStore_items.body_picture);

    return {
      head: character_head?.value?.toString() ?? "",
      body: character_body?.value?.toString() ?? "",
    };
  }

  private changed_head_picture = async () => {
    return await this.store.keyStoreChange(tauriStore_items.head_picture, () => {
      void this.queueCharacterArtRefresh();
    });
  }

  private changed_body_picture = async () => {
    return await this.store.keyStoreChange(tauriStore_items.body_picture, () => {
      void this.queueCharacterArtRefresh();
    });
  }

  private queueCharacterArtRefresh(): Promise<void> {
    const update = this.characterArtUpdateQueue.then(async () => {
      const character = await this.characterArt();
      if (!character.head || !character.body) {
        throw new Error("Character image paths are missing from the store.");
      }

      const headImage = document.getElementById("character_head");
      const bodyImage = document.getElementById("character_body");
      if (!(headImage instanceof HTMLImageElement) || !(bodyImage instanceof HTMLImageElement)) {
        throw new Error("Could not find the character image elements.");
      }

      headImage.src = character.head;
      bodyImage.src = character.body;
      await new CircleCropRunner([".character-head", ".character-body"]).run();
    });

    this.characterArtUpdateQueue = update.catch((error: unknown) => {
      console.error("Could not update character images:", error);
    });

    return this.characterArtUpdateQueue;
  }

  private changed_background_color = async () => {
    return await this.store.keyStoreChange(tauriStore_items.background_color, (item) => {
      document.documentElement.style.setProperty(
        "--app-background", item?.value?.toString() ?? "",
      )
      document.documentElement.style.setProperty(
        "--greenscreen_color", item?.value?.toString() ?? "",
      );
    });
  }

  private changed_character_scale = async () => {
    return await this.store.keyStoreChange(tauriStore_items.character_scale_input, (item) => {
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
    return await this.store.keyStoreChange(tauriStore_items.rotation_marker_active, (item) => {
      this.setDebugDotVisibility(this.normalizeDebugDot(item?.value));
    })
  }

  private changed_debugDotPositionX = async () => {
    return await this.store.keyStoreChange(tauriStore_items.rotation_marker_posX, (item) => {
      this.setDebugDotPosition(this.normalizeDebugDotPosition(item?.value, 0.5), "x");
    })
  }

  private changed_debugDotPositionY = async () => {
    return await this.store.keyStoreChange(tauriStore_items.rotation_marker_posY, (item) => {
      this.setDebugDotPosition(this.normalizeDebugDotPosition(item?.value, 0.54), "y");
    })
  }

  private characterScale = async () => {
    const characterScale = await this.store.getStoreItem(tauriStore_items.character_scale_input);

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
    const debugDotState = await this.store.getStoreItem(tauriStore_items.rotation_marker_active);
    return this.normalizeDebugDot(debugDotState?.value);
  }

  private debugDotPosX = async () => {
    const debugDotPosition = await this.store.getStoreItem(tauriStore_items.rotation_marker_posX);
    return this.normalizeDebugDotPosition(debugDotPosition?.value, 0.5);
  }

  private debugDotPosY = async () => {
    const debugDotPosition = await this.store.getStoreItem(tauriStore_items.rotation_marker_posY);
    return this.normalizeDebugDotPosition(debugDotPosition?.value, 0.54);
  }

  private normalizeDebugDot(value: unknown): boolean {
    return typeof value === "boolean" ? value : false;
  }

  private normalizeDebugDotPosition(value: unknown, baseNumber: number): number {
    const position = typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;

    if (!Number.isFinite(position)) {
      return baseNumber;
    }

    return Math.min(1, Math.max(0.01, position));
  }

  private setDebugDotVisibility(isActive: boolean): void {
    document.documentElement.style.setProperty(
      "--debug-dot-visibility",
      isActive ? "visible" : "hidden",
    );
  }

  private setDebugDotPosition(value: number, axis: DebugDotPositionAxis): void {
    document.documentElement.style.setProperty(
      `--origin_${axis}`,
      `${value * 100}%`,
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
    this.unlistedDebugDotPosX?.();
    this.unlistedDebugDotPosY?.();
    this.unlistenHeadPicture?.();
    this.unlistenBodyPicture?.();
  }

  private async SetElementsScreen(): Promise<void> {
    this.unlistenBackgroundColor = await this.changed_background_color();
    this.unlistedCharacterScale = await this.changed_character_scale();
    this.unlistedDebugDot = await this.changed_debugDotToggle();
    this.unlistedDebugDotPosX = await this.changed_debugDotPositionX();
    this.unlistedDebugDotPosY = await this.changed_debugDotPositionY();
    this.unlistenHeadPicture = await this.changed_head_picture();
    this.unlistenBodyPicture = await this.changed_body_picture();

    const [backgroundColor, characterScale, debugDot, debugDotPosX, debugDotPosY] = await Promise.all([
      this.background_color(),
      this.characterScale(),
      this.debugDot(),
      this.debugDotPosX(),
      this.debugDotPosY(),
    ]);

    document.documentElement.style.setProperty("--app-background", backgroundColor);
    document.documentElement.style.setProperty("--greenscreen_color", backgroundColor);

    await this.queueCharacterArtRefresh();

    document.documentElement.style.setProperty("--character_scale", String(characterScale));
    document.documentElement.style.setProperty("--character_picture_scale", String(characterScale));

    this.setDebugDotVisibility(debugDot);

    this.setDebugDotPosition(debugDotPosX, "x");
    this.setDebugDotPosition(debugDotPosY, "y");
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

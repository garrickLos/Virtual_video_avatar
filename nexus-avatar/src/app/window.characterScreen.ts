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

  constructor(){}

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

  ngAfterViewInit(): void {
    void this.SetElementsScreen().catch((error: unknown) => {
      console.error("Could not initialize character screen:", error);
    });
  }

  ngOnDestroy(): void {
    this.unlistenBackgroundColor?.();
  }

  private async SetElementsScreen(): Promise<void> {
    this.unlistenBackgroundColor = await this.changed_background_color();

    const [backgroundColor, character] = await Promise.all([
      this.background_color(),
      this.characterArt(),
    ]);

    if (!character.head || !character.body) {
      throw new Error("Character image paths are missing from the store.");
    }

    document.documentElement.style.setProperty("--app-background", backgroundColor);
    document.documentElement.style.setProperty("--greenscreen_color", backgroundColor);

    document.getElementById("character_head")?.setAttribute("src", character.head);
    document.getElementById("character_body")?.setAttribute("src", character.body);
    new CircleCropRunner([".character-head", ".character-body"]);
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

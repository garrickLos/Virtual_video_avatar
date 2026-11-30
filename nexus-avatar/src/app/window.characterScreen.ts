import { AfterViewInit, Component, signal } from "@angular/core";
import { ButtonComponent } from "./components/button.component";
import { talkingButtonComponent } from "./components/talking-button/talking-button.component";
import { openSpecificWindow } from "./window.characterScreen.components";
import { CircleCropRunner } from "./ImageCropper/CircleCropRunner";

@Component({
  selector: "app-character-screen",
  imports: [ButtonComponent, talkingButtonComponent],
  templateUrl: "./window.characterscreen.html",
  styleUrl: "./window.characterscreen.css",
})
export class CharacterScreenComponent implements AfterViewInit {

  constructor(){
    document.documentElement.style.setProperty("--app-background", "#00ff00");
  }

  ngAfterViewInit(): void {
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

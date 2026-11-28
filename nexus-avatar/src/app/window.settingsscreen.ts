import { Component } from "@angular/core";
import { FoldButtonComponent } from "./components/foldButton.component";
import { FbCharacterImagePath, FbCharacterScaling, FbDefaultColors, FbGreenscreenColors } from "./components/foldbuttonItems/_index";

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
}

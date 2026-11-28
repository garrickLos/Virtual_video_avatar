import { Component } from "@angular/core";
import { FoldButtonComponent } from "./components/foldButton.component";

const components_path: string = "./components"

@Component({
  selector: "app-settings-screen",
  imports: [FoldButtonComponent],
  templateUrl: "./window.settingsscreen.html",
  styleUrls: [
    "./window.characterscreen.css", 
    "./window.settingsscreen.css", 
    `${components_path}/foldButton.component.css`
  ],
})
export class SettingsScreenComponent {}

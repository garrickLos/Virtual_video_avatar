import { Component, EventEmitter, Output } from "@angular/core";

@Component({
  selector: "app-fold-button-item-greenscreen-settings",
  standalone: true,
  templateUrl: "./foldButtonItem.greenscreen.component.settings.html",
  styleUrls: [
    "./foldbutton.component.sharedStyling.css",
    "./foldButtonItem.greenscreen.component.greenscreenColor.css",
    "./foldButtonItem.greenscreen.component.defaultColors.css",
  ],
})
export class FoldButtonItemGreenscreenSettingsComponent {
  @Output() backgroundColorChanged = new EventEmitter<string>();
  @Output() defaultBackgroundColorSelected = new EventEmitter<string>();

  onColorChange(event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    this.backgroundColorChanged.emit(color);
  }

  onDefaultColorChange(event: Event): void {
    const color = (event.currentTarget as HTMLInputElement).value;
    this.defaultBackgroundColorSelected.emit(color);
  }
}

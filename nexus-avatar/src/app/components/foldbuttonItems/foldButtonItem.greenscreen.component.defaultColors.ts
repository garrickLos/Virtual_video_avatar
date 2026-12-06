import { Component, Output, EventEmitter } from "@angular/core";

@Component({
  selector: "app-fold-button-item-default-colors",
  standalone: true,
  templateUrl: "./foldButtonItem.greenscreen.component.defaultColors.html",
  styleUrls: ["./foldbutton.component.sharedStyling.css", "./foldButtonItem.greenscreen.component.defaultColors.css"],
})
export class FoldButtonItemDefaultColorsComponent {
  @Output() defaultBackgroundColorSelected = new EventEmitter<string>();

  onColorChange(event: Event): void {
    const color = (event.currentTarget as HTMLInputElement).value;
    this.defaultBackgroundColorSelected.emit(color);
  }
}

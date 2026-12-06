import { Component, EventEmitter, Output } from "@angular/core";

@Component({
  selector: "app-fold-button-item-greenscreen-color",
  standalone: true,
  templateUrl: "./foldButtonItem.greenscreen.component.greenscreenColor.html",
  styleUrls: ["./foldbutton.component.sharedStyling.css", "./foldButtonItem.greenscreen.component.greenscreenColor.css"],
})
export class FoldButtonItemGreenscreenColorComponent {
  @Output() backgroundColorChanged = new EventEmitter<string>();

  onColorChange(event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    this.backgroundColorChanged.emit(color);
  }
}

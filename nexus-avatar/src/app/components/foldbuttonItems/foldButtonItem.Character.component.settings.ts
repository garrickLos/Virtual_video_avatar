import { Component, EventEmitter, Output } from "@angular/core";

@Component({
  selector: "app-fold-button-item-character-settings",
  standalone: true,
  templateUrl: "./foldButtonItem.Character.component.settings.html",
  styleUrls: ["./foldbutton.component.sharedStyling.css", 
    "./foldButtonItem.Character.component.scaling.css"],
})
export class FoldButtonItemCharacterSettingsComponent {
  @Output() FoldButtonScalingCharacter = new EventEmitter<string>();
  @Output() FoldButtonDebugButtonToggle = new EventEmitter<boolean>();

  onScaleChange(event: Event): void {
    const scale = (event.currentTarget as HTMLInputElement).value;
    this.FoldButtonScalingCharacter.emit(scale);
  }

  DebugDotToggle(event: Event): void {
    const debugDot = (event.currentTarget as HTMLInputElement).checked;
    this.FoldButtonDebugButtonToggle.emit(debugDot);
  }
}

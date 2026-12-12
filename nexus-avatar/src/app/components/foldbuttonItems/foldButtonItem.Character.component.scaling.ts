import { Component, EventEmitter, Output } from "@angular/core";

@Component({
  selector: "app-fold-button-item-character-scaling",
  standalone: true,
  templateUrl: "./foldButtonItem.Character.component.scaling.html",
  styleUrls: ["./foldbutton.component.sharedStyling.css", "./foldButtonItem.Character.component.scaling.css"],
})
export class FoldButtonItemCharacterScalingComponent {
  @Output() FoldButtonScalingCharacter = new EventEmitter<string>();

  onScaleChange(event: Event): void {
    const scale = (event.currentTarget as HTMLInputElement).value;
    this.FoldButtonScalingCharacter.emit(scale);
  }
}

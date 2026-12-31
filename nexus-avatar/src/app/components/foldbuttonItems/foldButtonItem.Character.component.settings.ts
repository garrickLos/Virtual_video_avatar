import { Component, EventEmitter, Output } from "@angular/core";

type DebugDotPositionType = "position_x" | "position_y";

@Component({
  selector: "app-fold-button-item-character-settings",
  standalone: true,
  templateUrl: "./foldButtonItem.Character.component.settings.html",
  styleUrls: [
    "./foldbutton.component.sharedStyling.css",
    "./foldButtonItem.Character.component.scaling.css",
  ],
})
export class FoldButtonItemCharacterSettingsComponent {
  @Output() FoldButtonScalingCharacter = new EventEmitter<string>();
  @Output() FoldButtonDebugButtonToggle = new EventEmitter<boolean>();
  @Output() FoldButtonDebutDotPosition_x = new EventEmitter<number>();
  @Output() FoldButtonDebutDotPosition_y = new EventEmitter<number>();
  @Output() headPictureChanged = new EventEmitter<string>();
  @Output() bodyPictureChanged = new EventEmitter<string>();

  onScaleChange(event: Event): void {
    const scale = (event.currentTarget as HTMLInputElement).value;
    this.FoldButtonScalingCharacter.emit(scale);
  }

  DebugDotToggle(event: Event): void {
    const debugDot = (event.currentTarget as HTMLInputElement).checked;
    this.FoldButtonDebugButtonToggle.emit(debugDot);
  }

  DebugDotPosition(event: Event, positionType: DebugDotPositionType): void {
    const debugDotPosition = (event.currentTarget as HTMLInputElement).valueAsNumber;

    if (positionType === "position_x") {
      this.FoldButtonDebutDotPosition_x.emit(debugDotPosition);
    } else if (positionType === "position_y") {
      this.FoldButtonDebutDotPosition_y.emit(debugDotPosition);
    }
  }

  onHeadPictureChange(event: Event): void {
    this.readPicture(event, this.headPictureChanged, "head");
  }

  onBodyPictureChange(event: Event): void {
    this.readPicture(event, this.bodyPictureChanged, "body");
  }

  private readPicture(event: Event, output: EventEmitter<string>, pictureType: string): void {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      console.error(`The selected ${pictureType} file is not an image.`);
      input.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        console.error(`Could not read the selected ${pictureType} image.`);
        input.value = "";
        return;
      }

      output.emit(reader.result);
    };
    reader.onerror = () => {
      console.error(`Could not read the selected ${pictureType} image.`, reader.error);
      input.value = "";
    };
    reader.readAsDataURL(file);
  }
}

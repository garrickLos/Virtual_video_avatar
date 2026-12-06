import { Component, Input } from "@angular/core";
import { Fold_OpenClosed } from "./foldButton.component.action";

@Component({
  selector: "foldButtonComponent",
  templateUrl: "./foldButton.component.html",
  styleUrls: ["./foldButton.component.css"],
})
export class FoldButtonComponent {
  @Input() buttonId: string = '';

  foldButton(el_id: string): void {
    Fold_OpenClosed(el_id)
  }
}

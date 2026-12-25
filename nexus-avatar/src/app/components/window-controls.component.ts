import { Component, OnInit } from "@angular/core";
import { ButtonComponent } from "./button.component";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { getVersion } from "@tauri-apps/api/app";
import { timer } from "rxjs";

@Component({
  selector: "app-window-controls",
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: "./window-controls.component.html",
  styleUrl: "./window-controls.component.css",
})
export class WindowControlsComponent implements OnInit {
  currentVersion = "";
  reloadInterval = 300;

  ngOnInit(): void {
    timer(0, this.reloadInterval * 1000).subscribe(() => {
      void this.getCurrentVersion();
    });
  }

  appSettings(): void {
    console.log("Clicked the app settings");
    const el = document.getElementById("app-settings-dropdown");

    el?.classList.toggle("closed");
  }

  async getCurrentVersion(): Promise<void> {
    this.currentVersion = await getVersion();
    console.log(this.currentVersion);
  }

  minimize(): Promise<void> {
    return getCurrentWindow().minimize();
  }

  maximize(): Promise<void> {
    return getCurrentWindow().toggleMaximize();
  }

  close(): Promise<void> {
    return getCurrentWindow().close();
  }

  startDragging(event: MouseEvent): Promise<void> | undefined {
    if (
      event.target instanceof Element &&
      event.target.closest(".window-controls, .app-settings")
    ) {
      return;
    }

    return getCurrentWindow().startDragging();
  }
}

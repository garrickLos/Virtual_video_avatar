import { Component, type OnInit } from "@angular/core";
import { getVersion } from "@tauri-apps/api/app";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { timer } from "rxjs";
import { ButtonComponent } from "./button.component";
import { read_json } from "./shared/index";

interface Tag {
  name: string;
  zipball_url: string;
}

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
    getVersion()
      .then((version) => {
        this.currentVersion = version;
        void this.getCurrentVersion();
      })
      .catch((err) => console.error(err));

    this.setControlIcon(
      "minimize-button-svg-path",
      read_json("window-control-button-minimize-icon"),
    );
    this.setControlIcon(
      "maximize-button-svg-path",
      read_json("window-control-button-maximize-icon"),
    );
    this.setControlIcon("close-button-svg-path", read_json("window-control-button-close-icon"));

    timer(this.reloadInterval * 1000, this.reloadInterval * 1000).subscribe(() => {
      void this.getCurrentVersion();
    });
  }

  appSettings(): void {
    const el = document.getElementById("app-settings-dropdown");

    el?.classList.toggle("closed");
  }

  async getCurrentVersion(): Promise<void> {
    try {
      const versions = await this.getLatestVersion("garrickLos/Virtual_video_avatar", 5);
      const versionComparison = this.compareVersions(versions.name, this.currentVersion);

      if (versionComparison > 0) {
        const notificationEl = document.getElementById("logo-button-notification");
        const newVersionNotificationText = document.getElementById(
          "app-settings-item-appVersion-text",
        );

        console.log(`new version available: ${versions.name}`);

        notificationEl?.classList.toggle("closed", versionComparison <= 0);
        if (newVersionNotificationText) {
          newVersionNotificationText.textContent = `New Version available: ${versions.name}`;
        }
      }
    } catch (err) {
      console.error("Failed to get the current version:", err);
    }
  }

  private compareVersions(firstVersion: string, secondVersion: string): number {
    const parseVersion = (version: string): number[] => {
      const match = /^v?(\d+)\.(\d+)\.(\d+)$/i.exec(version.trim());
      if (!match) {
        throw new Error(`Invalid version format: ${version}`);
      }

      return match.slice(1).map(Number);
    };

    const first = parseVersion(firstVersion);
    const second = parseVersion(secondVersion);

    for (let index = 0; index < first.length; index++) {
      if (first[index] !== second[index]) {
        return first[index] < second[index] ? -1 : 1;
      }
    }

    return 0;
  }

  async github(url: string): Promise<Response> {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "versie-downloader",
    };

    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`GitHub gaf ${res.status} ${res.statusText} voor ${url}`);
    }
    return res;
  }

  async getLatestVersion(repo: string, amount: number): Promise<Tag> {
    const res = await this.github(`https://api.github.com/repos/${repo}/tags?per_page=${amount}`);
    const [versie] = (await res.json()) as Tag[];
    return versie;
  }

  setControlIcon(icon_id: string, svg_path_d: string): void {
    const el = document.getElementById(icon_id);

    if (el) {
      el?.setAttribute("d", svg_path_d);
    }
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

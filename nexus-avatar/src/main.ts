import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";
import { appConfig } from "./app/app.config";
import { tauriStore } from "./app/tauriStore/tauriStore";

const store = new tauriStore();
void store
  .fillStore()
  .then(() => bootstrapApplication(AppComponent, appConfig))
  .catch((error: unknown) => {
    console.error(error);
  });

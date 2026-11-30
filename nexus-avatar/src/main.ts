import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";
import { appConfig } from "./app/app.config";
import { tauriStore } from "./app/tauriStore/tauriStore";

const store = new tauriStore();

store.setStoreItem("some-key", 5);

console.log(await store.getStoreItem("some-key"));

bootstrapApplication(AppComponent, appConfig).catch((err) => {
  console.error(err);
});

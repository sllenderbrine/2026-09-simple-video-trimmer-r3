import { AppTheme } from "./ts/Ui/AppTheme";
import { WindowBar } from "./ts/Ui/WindowBar";

document.documentElement.oncontextmenu = e => e.preventDefault();
document.body.oncontextmenu = e => e.preventDefault();

AppTheme.setTheme("dark");

new WindowBar();
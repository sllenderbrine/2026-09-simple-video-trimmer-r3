import { WindowBarPrivate } from "../Private/WindowBarPrivate";
export * from "./WbarCss";

export class WindowBar {
    private _private: WindowBarPrivate;
    constructor() {
        this._private = new WindowBarPrivate(this);
    }
}
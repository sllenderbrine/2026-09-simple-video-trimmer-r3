import { WindowBarPrivate } from "../Private/WindowBarPrivate";

export class WindowBar {
    private _private: WindowBarPrivate;
    constructor() {
        this._private = new WindowBarPrivate(this);
    }
}
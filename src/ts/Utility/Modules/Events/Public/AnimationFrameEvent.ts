import { EventOwner } from "./EventOwner";
import { EventOwnerPrivate } from "../Private/EventOwnerPrivate";
import { AnimationFrameEventPrivate } from "../Private/AnimationFrameEventPrivate";

export interface AnimationFrameEventSettings {
    owners?: EventOwner[] | null,
    runFirst?: boolean,
}

/**
 * A single-callback event that triggers each rendered frame.
 */
export class AnimationFrameEvent {
    private _private: AnimationFrameEventPrivate;
    constructor(
        callback: (dt: number) => void,
        ...args: (AnimationFrameEventSettings | EventOwner | null)[]
    ) {
        this._private = new AnimationFrameEventPrivate(this, callback, ...args);
    }

    public isConnected() {
        return !this._private.disconnected;
    }

    /**
     * Disables this interval event and removes it from any associated event owners.
     */
    public disconnect(): void {
        this._private.disconnected = true;
        for(const v of this._private.owners) {
            EventOwnerPrivate.get(v)!.resources.delete(this);
        }
        this._private.owners.clear();
    }
}
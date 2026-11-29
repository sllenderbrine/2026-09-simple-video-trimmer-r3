import { AnimationFrameEvent, AnimationFrameEventSettings } from "../Public/AnimationFrameEvent";
import { EventOwner } from "../Public/EventOwner";
import { EventOwnerPrivate } from "./EventOwnerPrivate";

const privateMap = new WeakMap<any, AnimationFrameEventPrivate>();

export class AnimationFrameEventPrivate {
    public owners = new Set<EventOwner>();
    public disconnected = false;
    constructor(
        obj: AnimationFrameEvent,
        public callback: (dt: number) => void,
        ...args: (AnimationFrameEventSettings | EventOwner | null)[]
    ) {
        if(args.length === 0 || (args.length === 1 && !(args[0]! instanceof EventOwner) && args[0]!.owners === undefined))
            console.warn("AnimationFrameEvent created without any owners. Pass null argument to silence");
        args.forEach((v, i) => {
            if(v == null)
                return;
            if(v instanceof EventOwner) {
                this.owners.add(v);
                EventOwnerPrivate.get(v)!.resources.add(obj);
            } else {
                if(i !== 0)
                    throw new Error(`AnimationFrameEventSettings cannot be the #${i+1} argument.`);
                if(v.owners) {
                    for(const v2 of v.owners) {
                        this.owners.add(v2);
                        EventOwnerPrivate.get(v2)!.resources.add(obj);
                    }
                }
                if(v.runFirst) {
                    this.callback(0);
                }
            }
        });
        let frameTime = performance.now();
        const update = () => {
            let now = performance.now();
            let dt = (now - frameTime) / 1000;
            frameTime = now;
            if(this.disconnected)
                return;
            callback(dt);
            requestAnimationFrame(update);
        }
        update();
        privateMap.set(obj, this);
    }

    public static get(obj: any) {
        return privateMap.get(obj);
    }
}
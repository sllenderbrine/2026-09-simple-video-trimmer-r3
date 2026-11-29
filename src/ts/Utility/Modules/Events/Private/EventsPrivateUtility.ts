import { EventOwner } from "../Public/EventOwner";

export namespace EventsPrivateUtility {
    export function warnUndefinedOwners(
        args: ({ owners?: EventOwner[] | null } | EventOwner | null)[],
        className: string,
    ) {
        if(args.length > 1)
            return;
        if(args.length === 1) {
            if(args[0] === null)
                return;
            if(args[0] instanceof EventOwner)
                return;
            if(args[0].owners !== undefined)
                return;
        }
        const stack = (new Error().stack ?? "").substring(6).split("\n").splice(3).join("\n");
        console.warn(`${className} created without any owners. Pass null argument to silence.\n${stack}`);
    }
}
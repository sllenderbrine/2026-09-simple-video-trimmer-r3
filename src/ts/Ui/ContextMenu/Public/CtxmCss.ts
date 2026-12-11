import { CssUtility } from "../../../Utility";

export namespace CtxmCss {
    export let buttonHeight = 24;
    export let iconPaddingXTotal = 4;
    export let menuBorderRadius = 4;
    export let toggleButtonSize = 12;
    export let toggleButtonAnimationTime = 0.2;
    export let toggleButtonInnerMarginTotal = 4;
    export let headerPaddingX = 8;
    export let headerX = 24;
    export let headerHeight = 16;
    export let openAnimationTime = 0.1;
    export let closeAnimationTime = 0.2;
    export let windowBoundsPadding = 6;

    export let source = `
        :root[data-theme="dark"] {
            .contextmenu-header {
                // backdrop-filter: brightness(0.5) blur(4px);
                box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.25);
            }

            .contextmenu-buttoninteract:hover {
                background-color: rgba(255, 255, 255, 0.05);
                outline: 1px solid rgba(255, 255, 255, 0.2);
                box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.5);
            }

            .contextmenu-visual {
                box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.25);
            }
        }
            
        :root[data-theme="light"] {
            .contextmenu-header {
                // backdrop-filter: blur(4px);
                box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.1);
            }
                
            .contextmenu-buttoninteract:hover {
                background-color: rgba(0, 0, 0, 0.05);
                outline: 1px solid rgba(0, 0, 0, 0.2);
                box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.2);
            }

            .contextmenu-visual {
                box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.1);
            }
        }

        .contextmenu {
            container-type: size;
            position: absolute;
            user-select: none;
            border-radius: ${menuBorderRadius}px;
            z-index: 20;
        }

        .contextmenu-backgroundcontainer {
            position: absolute;
            border-radius: ${menuBorderRadius}px;
            width: 100cqw;
            height: 100cqh;
            user-select: none;
            overflow: hidden;
        }

        .contextmenu-background {
            position: absolute;
            border-radius: ${menuBorderRadius}px;
            width: 100cqw;
            height: 100cqh;
            pointer-events: none;
            user-select: none;
            background-color: var(--bw1);
        }

        .contextmenu-overlay {
            position: absolute;
            border-radius: ${menuBorderRadius}px;
            width: 100cqw;
            height: 100cqh;
            pointer-events: none;
            user-select: none;
        }

        .contextmenu-visual {
            position: absolute;
            width: 100cqw;
            height: 100cqh;
            pointer-events: none;
            user-select: none;
        }

        .contextmenu-interactscroll {
            position: absolute;
            width: 100cqw;
            height: 100cqh;
            overflow-x: hidden;
            overflow-y: auto;
            scrollbar-width: none;
        }

        .contextmenu-interact {
            position: absolute;
        }

        .contextmenu-contentscroll {
            position: absolute;
            width: 100cqw;
            height: 100cqh;
            overflow: hidden;
        }

        .contextmenu-content {
            position: absolute;
        }

        .contextmenu-divider {
            position: absolute;
            width: 100%;
            height: 0.8px;
            background-color: var(--bw2);
            opacity: 0.5;
        }

        .contextmenu-dividertitle {
            position: absolute;
            width: fit-content;
            height: 16px;
            align-content: center;
            font-size: 10px;
            color: var(--bw2);
        }

        .contextmenu-dividerright {
            position: absolute;
            height: 0.8px;
            background-color: var(--bw2);
            opacity: 0.5;
        }

        .contextmenu-button {
            position: absolute;
            width: 100%;
            height: ${buttonHeight}px;
            --prefixbg: color-mix(in srgb, var(--bw1) 50%, var(--bw1b));
        }

        .contextmenu-titlecontainer {
            height: ${buttonHeight}px;
            left: 0px;
            top: 0px;
            position: absolute;
            overflow: hidden;
            user-select: none;
            pointer-events: none;
        }

        .contextmenu-title {
            width: fit-content;
            height: 100%;
            left: 0px;
            top: 0px;
            position: absolute;
            align-content: center;
            text-align: left;
            white-space: nowrap;
            user-select: none;
            pointer-events: none;
            color: var(--bw3);
        }

        .contextmenu-keybind {
            height: ${buttonHeight}px;
            left: 0px;
            top: 0px;
            position: absolute;
            color: var(--bw2);
        }
            
        .contextmenu-keybindcontent {
            position: relative;
            width: fit-content;
            height: ${buttonHeight}px;
            overflow: hidden;
            user-select: none;
            pointer-events: none;
            display: flex;
            flex-direction: row;
        }

        .contextmenu-keybindtext {
            position: relative;
            width: fit-content;
            height: ${buttonHeight}px;
            align-content: center;
            text-align: left;
            white-space: nowrap;
            user-select: none;
            pointer-events: none;
            flex: 0 0 auto;
        }

        .contextmenu-keybindicon {
            position: relative;
            width: ${buttonHeight}px;
            height: ${buttonHeight}px;
            align-content: center;
            text-align: left;
            white-space: nowrap;
            user-select: none;
            pointer-events: none;
            flex: 0 0 auto;
            --icon-scale: 1;

            svg {
                width: 100%;
                height: 100%;
                scale: var(--icon-scale);
            }
        }

        .contextmenu-prefixicon {
            position: absolute;
            width: ${buttonHeight + iconPaddingXTotal}px;
            height: ${buttonHeight}px;
            user-select: none;
            pointer-events: none;
            text-align: center;
            align-content: center;
            color: var(--bw3);
            background-color: var(--prefixbg);

            svg {
                width: 100%;
                height: 100%;
            }
        }

        .contextmenu-scrollbar {
            position: absolute;
            background-color: var(--bw2);
            width: 4px;
            height: 50%;
            right: 6px;
            border-radius: 4px;
            top: 0px;
            transition: background-color 0.2s ease;
            pointer-events: none;
            user-select: none;
        }

        .contextmenu[data-scrollbar-visible="false"][data-scrollbar-hover="false"] .contextmenu-scrollbar {
            background-color: var(--bw1b);
        }

        .contextmenu[data-scrollbar-hover="true"] .contextmenu-scrollbar {
            background-color: var(--bw3b);
        }

        .contextmenu-scrollbarinteract {
            position: absolute;
            width: 13px;
            height: 50%;
            right: 0px;
            top: 0px;
            z-index: 2;
            user-select: none;
            cursor: pointer;
        }

        .contextmenu-buttoninteract {
            position: absolute;
            height: ${buttonHeight}px;
            padding: 0;
            border: none;
            outline: none;
            background-color: transparent;
            cursor: pointer;
            transition: background-color 0.05s ease;
        }

        .contextmenu-header {
            position: absolute;
            width: fit-content;
            height: ${headerHeight}px;
            align-content: center;
            background-color: color-mix(in srgb, var(--bw1) 50%, transparent);
            left: ${headerX}px;
            padding: 0px ${headerPaddingX}px;
            color: color-mix(in srgb, var(--bw3) 50%, transparent);
            outline: 2px solid var(--bw1);
            z-index: -1;
        }

        .contextmenu[data-header-position="top"] .contextmenu-header {
            top: -16px;
            border-top-left-radius: 2px;
            border-top-right-radius: 2px;
        }

        .contextmenu[data-header-position="bottom"] .contextmenu-header {
            bottom: -16px;
            border-bottom-left-radius: 2px;
            border-bottom-right-radius: 2px;
        }

        .contextmenu-radiobutton {
            position: absolute;
            width: ${buttonHeight + iconPaddingXTotal}px;
            height: ${buttonHeight}px;
            user-select: none;
            pointer-events: none;
            background-color: var(--prefixbg);
        }

        .contextmenu-radiobuttoncontent {
            position: absolute;
            width: ${toggleButtonSize}px;
            height: ${toggleButtonSize}px;
            border-radius: 50%;
            translate: -50% -50%;
            left: 50%;
            top: 50%;
            box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.5);
            background-color: var(--bw2);
            box-sizing: border-box;
            transition: background-color ${toggleButtonAnimationTime}s ease;
        }

        .contextmenu-radiobuttoncontentinner {
            position: absolute;
            width: ${toggleButtonSize - toggleButtonInnerMarginTotal - 2}px;
            height: ${toggleButtonSize - toggleButtonInnerMarginTotal - 2}px;
            translate: -50% -50%;
            left: 50%;
            top: 50%;
            border-radius: 50%;
            box-sizing: border-box;
            background-color: var(--prefixbg);
            border: ${(toggleButtonSize - toggleButtonInnerMarginTotal - 2) / 2}px solid var(--prefixbg);
            outline: 2px solid var(--prefixbg);
            transition: border ${toggleButtonAnimationTime / 2}s ease, background-color ${toggleButtonAnimationTime}s ease;
        }

        .contextmenu-radiobutton[data-value="true"] {
            .contextmenu-radiobuttoncontent {
                background-image: linear-gradient(135deg, var(--acc0), var(--acc1));
            }
            .contextmenu-radiobuttoncontentinner {
                background-color: transparent;
                border: 0px solid var(--prefixbg);
            }
        }

        .contextmenu-checkbox {
            position: absolute;
            width: ${buttonHeight + iconPaddingXTotal}px;
            height: ${buttonHeight}px;
            user-select: none;
            pointer-events: none;
            background-color: var(--prefixbg);
        }

        .contextmenu-checkboxcontent {
            position: absolute;
            border-radius: 2px;
            translate: -50% -50%;
            width: ${toggleButtonSize}px;
            height: ${toggleButtonSize}px;
            left: 50%;
            top: 50%;
            box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.5);
            background-color: var(--bw2);
            box-sizing: border-box;
            transition: background-color ${toggleButtonAnimationTime}s ease;
        }

        .contextmenu-checkboxcontentinner {
            position: absolute;
            width: ${toggleButtonSize - toggleButtonInnerMarginTotal - 2}px;
            height: ${toggleButtonSize - toggleButtonInnerMarginTotal - 2}px;
            translate: -50% -50%;
            left: 50%;
            top: 50%;
            box-sizing: border-box;
            background-color: var(--prefixbg);
            border: ${(toggleButtonSize - toggleButtonInnerMarginTotal - 2) / 2}px solid var(--prefixbg);
            outline: 2px solid var(--prefixbg);
            transition: border ${toggleButtonAnimationTime / 2}s ease, background-color ${toggleButtonAnimationTime}s ease;
        }

        .contextmenu-checkbox[data-value="true"] {
            .contextmenu-checkboxcontent {
                background-image: linear-gradient(135deg, var(--acc0), var(--acc1));
            }
            .contextmenu-checkboxcontentinner {
                background-color: transparent;
                border: 0px solid var(--prefixbg);
            }
        }

        .contextmenu-expandicon {
            position: absolute;
            width: ${buttonHeight + iconPaddingXTotal}px;
            height: ${buttonHeight}px;
            user-select: none;
            pointer-events: none;
            text-align: center;
            align-content: center;
            color: var(--bw3);

            svg {
                width: 100%;
                height: 100%;
            }
        }
    `;
    export let stylesheet = CssUtility.adoptStyle(source);
}
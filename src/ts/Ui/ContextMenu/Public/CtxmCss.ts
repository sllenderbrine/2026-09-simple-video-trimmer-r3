import { CssUtility, Vec2 } from "../../../Utility";

export namespace CtxmCss {
    export namespace values {
        export let buttonHeight = 24;
        export let prefixWidth = buttonHeight + 4;
        export let checkboxSize = 12;
        export let checkboxAnimationTime = 0.2;
        export let checkboxInnerSize = checkboxSize - 6;
        export let headerPaddingX = 8;
        export let headerX = 24;
        export let headerHeight = 16;
        export let openAnimationTime = 0.1;
        export let closeAnimationTime = 0.2;
        export let windowMargin = 6;
        export let menuBorderRadius = 4;
        export let prefixIconBorderRadius = 12;
        export let buttonBorderRadius = 2;
    };

    export let source: string;
    export let stylesheet: HTMLStyleElement;
    
    export function updateStyle() {
        stylesheet?.remove();
        source = `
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
                border-radius: ${values.menuBorderRadius}px;
                z-index: 20;
            }

            .contextmenu-backgroundcontainer {
                position: absolute;
                border-radius: ${values.menuBorderRadius}px;
                width: 100cqw;
                height: 100cqh;
                user-select: none;
                overflow: hidden;
            }

            .contextmenu-background {
                position: absolute;
                border-radius: ${values.menuBorderRadius}px;
                width: 100cqw;
                height: 100cqh;
                pointer-events: none;
                user-select: none;
                background-color: var(--bw1);
            }

            .contextmenu-overlay {
                position: absolute;
                border-radius: ${values.menuBorderRadius}px;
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
                height: ${values.buttonHeight}px;
                --prefixbg: color-mix(in srgb, var(--bw1) 50%, var(--bw1b));
            }

            .contextmenu-titlecontainer {
                height: ${values.buttonHeight}px;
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
                height: ${values.buttonHeight}px;
                left: 0px;
                top: 0px;
                position: absolute;
                color: var(--bw2);
            }
                
            .contextmenu-keybindcontent {
                position: relative;
                width: fit-content;
                height: ${values.buttonHeight}px;
                overflow: hidden;
                user-select: none;
                pointer-events: none;
                display: flex;
                flex-direction: row;
            }

            .contextmenu-keybindtext {
                position: relative;
                width: fit-content;
                height: ${values.buttonHeight}px;
                align-content: center;
                text-align: left;
                white-space: nowrap;
                user-select: none;
                pointer-events: none;
                flex: 0 0 auto;
            }

            .contextmenu-keybindicon {
                position: relative;
                width: ${values.buttonHeight}px;
                height: ${values.buttonHeight}px;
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
                width: ${values.prefixWidth}px;
                height: ${values.buttonHeight}px;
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

            .contextmenu-prefixicon[data-connector-prev="false"] {
                border-top-left-radius: ${values.prefixIconBorderRadius}px;
                border-top-right-radius: ${values.prefixIconBorderRadius}px;
            }

            .contextmenu-prefixicon[data-connector-next="false"] {
                border-bottom-left-radius: ${values.prefixIconBorderRadius}px;
                border-bottom-right-radius: ${values.prefixIconBorderRadius}px;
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
                height: ${values.buttonHeight}px;
                padding: 0;
                border: none;
                outline: none;
                background-color: transparent;
                cursor: pointer;
                transition: background-color 0.05s ease;
            }

            .contextmenu-buttoninteract[data-connector-prev="false"] {
                border-top-left-radius: ${values.buttonBorderRadius}px;
                border-top-right-radius: ${values.buttonBorderRadius}px;
            }

            .contextmenu-buttoninteract[data-connector-next="false"] {
                border-bottom-left-radius: ${values.buttonBorderRadius}px;
                border-bottom-right-radius: ${values.buttonBorderRadius}px;
            }

            .contextmenu-header {
                position: absolute;
                width: fit-content;
                height: ${values.headerHeight}px;
                align-content: center;
                background-color: color-mix(in srgb, var(--bw1) 50%, transparent);
                left: ${values.headerX}px;
                padding: 0px ${values.headerPaddingX}px;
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
                width: ${values.prefixWidth}px;
                height: ${values.buttonHeight}px;
                user-select: none;
                pointer-events: none;
            }

            .contextmenu-radiobuttoncontent {
                position: absolute;
                width: ${values.checkboxSize}px;
                height: ${values.checkboxSize}px;
                border-radius: 50%;
                translate: -50% -50%;
                left: 50%;
                top: 50%;
                box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.5);
                background-color: var(--bw2);
                box-sizing: border-box;
                transition: background-color ${values.checkboxAnimationTime}s ease;
            }

            .contextmenu-radiobuttoncontentinner {
                position: absolute;
                width: ${values.checkboxInnerSize}px;
                height: ${values.checkboxInnerSize}px;
                translate: -50% -50%;
                left: 50%;
                top: 50%;
                border-radius: 50%;
                box-sizing: border-box;
                background-color: var(--prefixbg);
                border: ${(values.checkboxInnerSize) / 2}px solid var(--prefixbg);
                outline: 2px solid var(--prefixbg);
                transition: border ${values.checkboxAnimationTime / 2}s ease, background-color ${values.checkboxAnimationTime}s ease;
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
                width: ${values.prefixWidth}px;
                height: ${values.buttonHeight}px;
                user-select: none;
                pointer-events: none;
            }

            .contextmenu-checkboxcontent {
                position: absolute;
                border-radius: 2px;
                translate: -50% -50%;
                width: ${values.checkboxSize}px;
                height: ${values.checkboxSize}px;
                left: 50%;
                top: 50%;
                box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.5);
                background-color: var(--bw2);
                box-sizing: border-box;
                transition: background-color ${values.checkboxAnimationTime}s ease;
            }

            .contextmenu-checkboxcontentinner {
                position: absolute;
                width: ${values.checkboxInnerSize}px;
                height: ${values.checkboxInnerSize}px;
                translate: -50% -50%;
                left: 50%;
                top: 50%;
                box-sizing: border-box;
                background-color: var(--prefixbg);
                border: ${(values.checkboxInnerSize) / 2}px solid var(--prefixbg);
                outline: 2px solid var(--prefixbg);
                transition: border ${values.checkboxAnimationTime / 2}s ease, background-color ${values.checkboxAnimationTime}s ease;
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
                width: ${values.prefixWidth}px;
                height: ${values.buttonHeight}px;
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
        stylesheet = CssUtility.adoptStyle(source);
    }

    updateStyle();
}
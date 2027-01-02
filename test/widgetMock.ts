import { vi } from "vitest";

type Props = Record<string, unknown> & {
  name?: string;
  onClick?: (event?: unknown) => unknown;
};

export interface WidgetNode {
  type: string;
  props: Props;
  children: (WidgetNode | string)[];
  parent: WidgetNode | null;
}

type Component = (props: Record<string, unknown>) => WidgetNode;
type SyncedState = Record<string, unknown>;

let registeredComponent: Component | null = null;
let activeState: SyncedState | null = null;
let isRendering = false;
let currentUser: TestUser | null = null;

export interface TestUser {
  id: string | null;
  name: string;
  photoUrl: string | null;
  color: string;
  sessionId: number;
}

export const notify = vi.fn();

export const switchUser = (user: TestUser | null) => {
  currentUser = user;
};

const toJson = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const h = (
  type: string | Component,
  props: Record<string, unknown> | null,
  ...children: unknown[]
): WidgetNode => {
  if (typeof type === "function") {
    return type({ ...props, children });
  }
  if (typeof type !== "string") {
    throw new Error("The widget uses a component missing from widgetMock");
  }
  const node: WidgetNode = {
    type,
    props: { ...props },
    children: children
      .flat(Infinity)
      .filter((child) => child != null && typeof child !== "boolean")
      .map((child) =>
        typeof child === "object" ? (child as WidgetNode) : String(child)
      ),
    parent: null,
  };
  node.children.forEach((child) => {
    if (typeof child !== "string") {
      child.parent = node;
    }
  });
  return node;
};

const useSyncedState = (key: string, defaultValue: unknown) => {
  const state = activeState;
  if (state === null || !isRendering) {
    throw new Error("useSyncedState must be called while rendering");
  }
  const read = () => {
    if (key in state) {
      return state[key];
    }
    return typeof defaultValue === "function" ? defaultValue() : defaultValue;
  };
  const write = (value: unknown) => {
    if (isRendering) {
      throw new Error("Synced state must not be updated while rendering");
    }
    state[key] = toJson(typeof value === "function" ? value(read()) : value);
  };
  return [read(), write];
};

Object.assign(globalThis, {
  figma: {
    get currentUser() {
      if (isRendering) {
        throw new Error("figma.currentUser cannot be read while rendering");
      }
      return currentUser;
    },
    notify,
    widget: {
      h,
      register: (component: Component) => {
        registeredComponent = component;
      },
      useSyncedState,
      AutoLayout: "AutoLayout",
      Ellipse: "Ellipse",
      Frame: "Frame",
      Image: "Image",
      Rectangle: "Rectangle",
      SVG: "SVG",
      Text: "Text",
    },
  },
});

const getDescendants = (node: WidgetNode): WidgetNode[] =>
  node.children.flatMap((child) =>
    typeof child === "string" ? [] : [child, ...getDescendants(child)]
  );

export const getText = (node: WidgetNode): string =>
  node.children
    .map((child) => (typeof child === "string" ? child : getText(child)))
    .filter((text) => text !== "")
    .join(" ")
    .trim();

/** Renders the widget from the given synced state, as FigJam does for a placed widget. */
export const mountWidget = async (initialState: SyncedState = {}) => {
  const { default: main } = await import("../src/main");
  main();
  const state = toJson(initialState);

  const render = (): WidgetNode => {
    if (registeredComponent === null) {
      throw new Error("The widget is not registered");
    }
    activeState = state;
    isRendering = true;
    try {
      return h(registeredComponent, null);
    } finally {
      isRendering = false;
    }
  };

  const findAllByName = (name: string, root = render()): WidgetNode[] =>
    getDescendants(root).filter((node) => node.props.name === name);

  const getByName = (name: string): WidgetNode => {
    const nodes = findAllByName(name);
    if (nodes.length !== 1) {
      throw new Error(`Expected one "${name}", found ${nodes.length}`);
    }
    return nodes[0];
  };

  const findText = (text: string): WidgetNode | undefined =>
    getDescendants(render()).find(
      (node) => node.type === "Text" && getText(node) === text
    );

  const click = async (target: WidgetNode) => {
    let node: WidgetNode | null = target;
    while (node !== null && node.props.onClick === undefined) {
      node = node.parent;
    }
    await node?.props.onClick?.();
  };

  const clickText = async (text: string) => {
    const node = findText(text);
    if (node === undefined) {
      throw new Error(`"${text}" is not shown`);
    }
    await click(node);
  };

  return { state, click, clickText, findAllByName, findText, getByName };
};

import { Element, Frame } from "@craftjs/core";
import {
  BuilderEditor,
  BuilderInspector,
  BuilderProvider,
  BuilderSidebar,
  createCraftResolver,
} from "@/index";
import { createDemoBuilder } from "./createDemoBuilder";

const builder = createDemoBuilder();
const resolver = createCraftResolver(builder);
const Text = resolver.Text;
const Button = resolver.Button;

export function DemoApp() {
  return (
    <BuilderProvider builder={builder}>
      <BuilderEditor>
        <div className="grid min-h-svh grid-cols-[18rem_1fr_20rem] bg-background text-foreground">
          <BuilderSidebar />

          <main className="flex min-h-svh flex-col bg-muted/20">
            <div className="border-b px-6 py-4 text-left">
              <h1 className="m-0 text-2xl">React Craft Builder</h1>
              <p className="text-sm text-muted-foreground">
                Plugin-driven block palette and inspector shell.
              </p>
            </div>

            <div className="flex-1 p-6">
              <div className="flex h-full min-h-[32rem] rounded-2xl border bg-card p-6 shadow-sm">
                <Frame>
                  <Element
                    is="div"
                    className="flex min-h-full w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-background p-6"
                    canvas
                  >
                    <Element is={Text} text="Edit me" />
                    <Element is={Button} label="Click me" />
                  </Element>
                </Frame>
              </div>
            </div>
          </main>

          <BuilderInspector />
        </div>
      </BuilderEditor>
    </BuilderProvider>
  );
}

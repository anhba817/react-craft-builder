import { Button } from "@/components/ui/button";
import { Editor, Element, Frame } from "@craftjs/core";

function App() {
  return (
    <Editor resolver={{}}>
      <Frame>
        <Element
          className="flex min-h-svh flex-col items-center justify-center"
          canvas
        >
          <Button>Click me</Button>
        </Element>
      </Frame>
    </Editor>
  );
}

export default App;

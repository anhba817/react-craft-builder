import { useNode } from "@craftjs/core";

export type TextBlockProps = {
  text: string;
};

export const TextComponent: React.FC<TextBlockProps> = ({ text }) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <p
      ref={(ref) => {
        connect(drag(ref!));
      }}
    >
      {text}
    </p>
  );
};

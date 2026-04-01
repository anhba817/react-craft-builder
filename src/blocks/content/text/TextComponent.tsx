import { useNode } from "@craftjs/core";

export type TextProps = {
  text: string;
};

export const TextComponent: React.FC<TextProps> = ({ text }) => {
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

export const TextSettings = () => {
  const { actions, text } = useNode((node) => ({
    text: node.data.props.text,
  }));

  return (
    <input
      value={text}
      onChange={(e) =>
        actions.setProp((props: TextProps) => {
          props.text = e.target.value;
        })
      }
    />
  );
};

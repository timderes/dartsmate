import { Text } from "@mantine/core";
import { useEffect, useState } from "react";

const START_DELAY = 450;
const CHAR_DELAY = 32;

/** Text that flows in character by character, like someone typing a chat message. */
export const TypedText = ({ text }: { text: string }) => {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    let timer: ReturnType<typeof setTimeout>;
    const step = (n: number) => {
      setShown(n);
      if (n < text.length) timer = setTimeout(() => step(n + 1), CHAR_DELAY);
    };
    timer = setTimeout(() => step(1), START_DELAY);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <Text size="sm" aria-label={text} style={{ minHeight: "1.4em" }}>
      {shown === 0 ? "…" : text.slice(0, shown)}
    </Text>
  );
};

import { Tabs } from "@mantine/core";
import { TokenizerLayout } from "./TokenizerLayout";
import { BPEPlayground } from "./BPEPlayground";

export function TokenLab() {
  return (
    <Tabs defaultValue="bpe" variant="pills">
      <Tabs.List mb={24}>
        <Tabs.Tab value="bpe">BPE (Byte Pair Encoding)</Tabs.Tab>
        <Tabs.Tab value="wordpiece">WordPiece</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="bpe">
        <TokenizerLayout
          title="BPE Tokenizer Simulator"
          description="Watch how Byte Pair Encoding merges the most frequent character pairs iteratively to build a vocabulary from a corpus."
          trainingControls={<BPEPlayground />}
          visualizationArea={null}
        />
      </Tabs.Panel>

      <Tabs.Panel value="wordpiece">
        <TokenizerLayout
          title="WordPiece Tokenizer Simulator"
          description="Coming soon: See how WordPiece uses likelihood-based merging instead of frequency."
          trainingControls={
            <div style={{ padding: "2rem", textAlign: "center", opacity: 0.5 }}>
              WordPiece playground coming in a future update...
            </div>
          }
          visualizationArea={null}
        />
      </Tabs.Panel>
    </Tabs>
  );
}

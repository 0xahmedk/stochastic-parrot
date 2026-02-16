import { Container, Title, Text, Divider, Stack, List } from "@mantine/core";
import { TokenLab } from "./components/TokenLab";
import "./App.css";

function App() {
  return (
    <Container size="md" style={{ maxWidth: "800px" }} py={80} px={32}>
      <Stack gap={48}>
        {/* Hero Section */}
        <Stack gap={16}>
          <Title order={1} size="3.5rem" fw={700} lh={1.1}>
            Stochastic Parrot
          </Title>
          <Text size="xl" c="dimmed" fw={400}>
            Deconstructing the engine of Large Language Models.
          </Text>
          <Divider my={"md"} />
        </Stack>

        {/* What is a Stochastic Parrot */}
        <Stack gap={24}>
          <Title order={2} size="2rem" fw={600}>
            What is a Stochastic Parrot?
          </Title>
          <Text size="lg" lh={1.7}>
            Most people view Large Language Models (LLMs) as digital brains
            capable of reasoning. To a software engineer, this is a dangerous
            abstraction.
          </Text>
          <Text size="lg" lh={1.7}>
            Under the hood, an LLM is a <strong>Stochastic Parrot</strong>. It
            doesn't "know" facts; it predicts sequences.
          </Text>
          <Stack gap={12} pl={24}>
            <Text size="lg" lh={1.7}>
              <strong>Stochastic:</strong> It involves a random probability
              distribution (it's a roll of the dice).
            </Text>
            <Text size="lg" lh={1.7}>
              <strong>Parrot:</strong> It repeats patterns found in trillions of
              lines of human text without understanding the underlying meaning.
            </Text>
          </Stack>
        </Stack>

        {/* The Transformation Pipeline */}
        <Stack gap={24}>
          <Title order={2} size="2rem" fw={600}>
            The Transformation Pipeline
          </Title>
          <Text size="lg" lh={1.7}>
            To demystify the magic, we have to look at how a string of text
            becomes a statistical prediction. The journey follows a strict
            pipeline:
          </Text>
          <Stack gap={12} pl={24}>
            <Text size="lg" lh={1.7}>
              <strong>Tokenization:</strong> Chopping text into "atoms" the
              machine can count.
            </Text>
            <Text size="lg" lh={1.7}>
              <strong>Embedding:</strong> Turning those atoms into points in a
              high-dimensional map.
            </Text>
            <Text size="lg" lh={1.7}>
              <strong>Attention:</strong> Calculating which atoms "matter" more
              in a specific sentence.
            </Text>
            <Text size="lg" lh={1.7}>
              <strong>Inference:</strong> Rolling the dice to pick the next most
              likely atom.
            </Text>
          </Stack>
        </Stack>

        {/* The Atom of Language: Tokenization */}
        <Stack gap={24}>
          <Title order={2} size="2rem" fw={600}>
            The Atom of Language: Tokenization
          </Title>

          <Text size="lg" lh={1.7}>
            Before an LLM can process text, it must break language down into
            discrete units. But what should those units be?
          </Text>

          <Stack gap={16}>
            <Text size="lg" lh={1.7} fw={500}>
              The Tokenization Spectrum:
            </Text>

            <List spacing="md" size="lg">
              <List.Item>
                <Text size="lg" lh={1.7}>
                  <strong>Character-level:</strong> Too granular. Each letter is
                  treated independently (<code>b-r-e-a-d</code> = 5 unrelated
                  units). No inherent meaning, massive sequence lengths.
                </Text>
              </List.Item>

              <List.Item>
                <Text size="lg" lh={1.7}>
                  <strong>Word-level:</strong> Vocabulary explosion. Every
                  unique word needs its own token. What happens when you see
                  "breadmaking" but only know "bread"?{" "}
                  <strong>Out-of-Vocabulary (OOV)</strong> crisis.
                </Text>
              </List.Item>

              <List.Item>
                <Text size="lg" lh={1.7}>
                  <strong>Subword-level:</strong> The sweet spot. Break words
                  into meaningful chunks. "breadmaking" becomes{" "}
                  <code>["bread", "making"]</code>. The model learns patterns
                  without needing infinite vocabulary.
                </Text>
              </List.Item>
            </List>
          </Stack>

          <Text size="lg" lh={1.7}>
            This is where <strong>Byte Pair Encoding (BPE)</strong> enters the
            stage.
          </Text>
        </Stack>

        {/* BPE Context */}
        <Stack gap={24}>
          <Title order={2} size="2rem" fw={600}>
            Byte Pair Encoding: From Compression to NLP
          </Title>

          <Text size="lg" lh={1.7}>
            BPE was originally a data compression algorithm. The idea was
            simple: find the most frequent pair of bytes in a file and replace
            them with a new, unused byte. Repeat until you can't compress
            further.
          </Text>

          <Text size="lg" lh={1.7}>
            In 2015, Sennrich et al. adapted BPE for neural machine translation.
            Instead of bytes, it operates on character sequences. Instead of
            compression, it builds a vocabulary.
          </Text>

          <Text size="lg" lh={1.7}>
            BPE is now the tokenization backbone of models like{" "}
            <strong>GPT</strong>, <strong>RoBERTa</strong>, and many others.
            It's a frequency-based algorithm—essentially n-gram counting with a
            merge operation.
          </Text>

          <Stack gap={12} pl={24}>
            <Text size="lg" lh={1.7}>
              <strong>The Algorithm:</strong>
            </Text>
            <List type="ordered" spacing="sm" size="lg">
              <List.Item>
                Start with a vocabulary of individual characters.
              </List.Item>
              <List.Item>
                Find the most frequent pair of adjacent tokens in the corpus.
              </List.Item>
              <List.Item>Merge that pair into a new token.</List.Item>
              <List.Item>
                Repeat until you reach a target vocabulary size or no more
                merges are beneficial.
              </List.Item>
            </List>
          </Stack>

          <Text size="lg" lh={1.7}>
            Let's see it in action.
          </Text>
        </Stack>

        {/* Interactive Lab */}
        <Stack gap={24}>
          <Divider my="xl" />
          <TokenLab />
          <Divider my="xl" />
        </Stack>
      </Stack>
    </Container>
  );
}

export default App;

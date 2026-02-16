import { useState, useEffect, useRef } from "react";
import {
  Stack,
  Button,
  Group,
  Text,
  Card,
  Code,
  Badge,
  Divider,
  Mark,
  Table,
  Loader,
  Paper,
  Center,
} from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import {
  trainBPE,
  applyBPE,
  getTrainedCharacters,
  type BPEStep,
} from "../utils/bpe";
import { corpusToTokens, getPairsFromTokens } from "../utils/scanner";
import "./BPEPlayground.css";

export function BPEPlayground() {
  const [isTrained, setIsTrained] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<BPEStep[]>([]);
  const [testTokens, setTestTokens] = useState<string[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [isTokenizing, setIsTokenizing] = useState(false);

  // Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [scanningIteration, setScanningIteration] = useState<number | null>(
    null,
  );
  const [activePairIndex, setActivePairIndex] = useState(-1);
  const [liveCounts, setLiveCounts] = useState<Record<string, number>>({});
  const [scanStatus, setScanStatus] = useState("");
  const [foundWinner, setFoundWinner] = useState(false);

  // Refs for auto-scrolling
  const iterationRefs = useRef<(HTMLDivElement | null)[]>([]);
  const testButtonRef = useRef<HTMLDivElement | null>(null);
  const scannerRef = useRef<HTMLDivElement | null>(null);

  // Training data
  const baseCorpus = "fred fed ted bread and ted fed fred bread";
  const testSentence = "freddy fed a red ted";
  const numMerges = 3;

  // Scanner animation effect
  useEffect(() => {
    if (!isScanning || scanningIteration === null || !steps[scanningIteration])
      return;

    const tokens = corpusToTokens(baseCorpus);
    const pairs = getPairsFromTokens(tokens);
    const stepData = steps[scanningIteration];
    const winnerPair = stepData.bestPair;

    let currentIndex = 0;
    const scanSpeed = currentIndex < 5 ? 150 : 80; // Slow start, then speed up

    setScanStatus("Scanning corpus for frequent patterns...");
    const counts: Record<string, number> = {};

    const scanInterval = setInterval(() => {
      if (currentIndex >= pairs.length) {
        // Scanning complete
        clearInterval(scanInterval);
        setFoundWinner(true);
        setScanStatus(
          `Winner Found! Merging '${winnerPair[0]}' + '${winnerPair[1]}' → '${winnerPair[0] + winnerPair[1]}'`,
        );

        // Move to next step after showing winner
        setTimeout(() => {
          setIsScanning(false);
          setScanningIteration(null);
          setActivePairIndex(-1);
          setLiveCounts({});
          setFoundWinner(false);
          setScanStatus("");
          setCurrentStep((prev) => prev + 1);

          // Scroll to the iteration
          setTimeout(() => {
            if (iterationRefs.current[scanningIteration]) {
              iterationRefs.current[scanningIteration]?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
            }
          }, 100);
        }, 1500);

        return;
      }

      const currentPair = pairs[currentIndex].pair;
      const pairKey = `${currentPair[0]},${currentPair[1]}`;

      // Update counts
      counts[pairKey] = (counts[pairKey] || 0) + 1;
      setLiveCounts({ ...counts });
      setActivePairIndex(currentIndex);

      currentIndex++;
    }, scanSpeed);

    return () => clearInterval(scanInterval);
  }, [isScanning, scanningIteration, steps, baseCorpus, iterationRefs]);

  // Sequential step progression (now includes scanning)
  useEffect(() => {
    if (isTraining && currentStep < numMerges && !isScanning) {
      // Start scanning for this iteration
      const timer = setTimeout(() => {
        setIsScanning(true);
        setScanningIteration(currentStep);

        // Scroll to scanner
        setTimeout(() => {
          scannerRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 100);
      }, 500);
      return () => clearTimeout(timer);
    } else if (isTraining && currentStep === numMerges) {
      // Training complete
      setTimeout(() => {
        setIsTraining(false);
        setIsTrained(true);
        setTimeout(() => {
          testButtonRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 300);
      }, 0);
    }
  }, [isTraining, currentStep, numMerges, isScanning]);

  const handleTrain = () => {
    setIsTraining(true);
    setIsTesting(false);
    setTestTokens([]);
    setCurrentStep(0);

    // Run BPE training algorithm immediately
    const trainingSteps = trainBPE(baseCorpus, numMerges);
    setSteps(trainingSteps);
  };

  const handleTest = () => {
    if (steps.length === 0) return;

    setIsTokenizing(true);

    // Get the final merge rules from training
    const finalStep = steps[steps.length - 1];
    const mergeRules = finalStep.mergeRules;

    // Get trained character set
    const trainedChars = getTrainedCharacters(baseCorpus);

    // Apply BPE to test sentence with animation delay
    setTimeout(() => {
      const tokens = applyBPE(testSentence, mergeRules, trainedChars);
      setTestTokens(tokens);
      setIsTesting(true);
      setIsTokenizing(false);
    }, 800);
  };

  const handleReset = () => {
    setIsTrained(false);
    setIsTraining(false);
    setIsTesting(false);
    setIsTokenizing(false);
    setCurrentStep(0);
    setSteps([]);
    setTestTokens([]);
    // Reset scanner state
    setIsScanning(false);
    setScanningIteration(null);
    setActivePairIndex(-1);
    setLiveCounts({});
    setScanStatus("");
    setFoundWinner(false);
  };

  return (
    <Stack gap={32}>
      {/* Control Panel */}
      <Stack gap={16}>
        <Group>
          <Button
            onClick={handleTrain}
            loading={isTraining}
            disabled={isTrained}
            variant="filled"
            size="md"
          >
            Train
          </Button>
          <Button onClick={handleReset} variant="subtle" size="md">
            Reset
          </Button>
        </Group>

        {/* Base Corpus Display */}
        <Stack gap={8}>
          <Text size="sm" fw={500} c="dimmed">
            Base Corpus:
          </Text>
          <Code
            block
            style={{
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: "0.95rem",
            }}
          >
            {baseCorpus}
          </Code>
        </Stack>

        {/* Test Sentence Display */}
        <Stack gap={8}>
          <Text size="sm" fw={500} c="dimmed">
            Test Sentence:
          </Text>
          <Code
            block
            style={{
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: "0.95rem",
            }}
          >
            {testSentence}
          </Code>
        </Stack>
      </Stack>

      {/* Simulation Area */}
      {steps.length > 0 && (
        <Stack gap={16}>
          <Divider label="Training Iterations" labelPosition="center" />

          {/* Initial Vocabulary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card padding="lg" radius="md" withBorder bg="dark.8">
              <Stack gap={12}>
                <Group justify="space-between">
                  <Badge variant="filled" color="gray" size="lg">
                    Initial State
                  </Badge>
                  <Text size="sm" c="dimmed">
                    Character-level tokenization
                  </Text>
                </Group>

                <Stack gap={8}>
                  <Text size="sm" fw={500}>
                    Initial Vocabulary (Character tokens):
                  </Text>
                  <Code
                    block
                    style={{
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      fontSize: "0.9rem",
                    }}
                  >
                    {baseCorpus
                      .split("")
                      .filter(
                        (char, idx, arr) =>
                          arr.indexOf(char) === idx && char !== " ",
                      )
                      .sort()
                      .join(", ")}
                  </Code>
                </Stack>

                <Stack gap={8}>
                  <Text size="sm" fw={500}>
                    Corpus (split into characters):
                  </Text>
                  <Code
                    block
                    style={{
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      fontSize: "0.9rem",
                    }}
                  >
                    {baseCorpus
                      .split(" ")
                      .map((word) => word.split("").join(" "))
                      .join("  |  ")}
                  </Code>
                </Stack>

                <Text size="xs" c="dimmed" mt={4}>
                  Starting with individual characters. Now we'll merge the most
                  frequent pairs iteratively...
                </Text>
              </Stack>
            </Card>
          </motion.div>

          {/* Scanner Component */}
          {isScanning && scanningIteration !== null && (
            <motion.div
              ref={scannerRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card
                padding="lg"
                radius="md"
                withBorder
                bg="blue.9"
                style={{ borderColor: "#339AF0" }}
              >
                <Stack gap={16}>
                  <Group justify="space-between" align="center">
                    <Badge
                      variant="filled"
                      color="cyan"
                      size="lg"
                      style={{ animation: "pulse 2s infinite" }}
                    >
                      Scanning... (Iteration {scanningIteration + 1})
                    </Badge>
                    <Text size="sm" c="cyan.2" fw={500}>
                      {scanStatus}
                    </Text>
                  </Group>

                  {/* Live Corpus Scanner */}
                  <Stack gap={8}>
                    <Text size="sm" fw={500} c="white">
                      Corpus Analysis:
                    </Text>
                    <Paper p="md" radius="sm" bg="dark.9">
                      <Code
                        block
                        style={{
                          fontFamily:
                            "'JetBrains Mono', 'Fira Code', monospace",
                          fontSize: "0.9rem",
                          backgroundColor: "transparent",
                        }}
                      >
                        {baseCorpus.split(" ").map((word, wordIdx) => (
                          <span key={wordIdx}>
                            {word.split("").map((char, charIdx) => {
                              const tokens = corpusToTokens(baseCorpus);
                              const pairs = getPairsFromTokens(tokens);
                              const globalCharIdx = tokens.findIndex(
                                (t) =>
                                  t.wordIndex === wordIdx &&
                                  t.charIndex === charIdx,
                              );
                              const isActiveStart =
                                activePairIndex >= 0 &&
                                pairs[activePairIndex]?.index === globalCharIdx;
                              const isActiveEnd =
                                activePairIndex >= 0 &&
                                pairs[activePairIndex]?.index + 1 ===
                                  globalCharIdx;

                              if (isActiveStart || isActiveEnd) {
                                return (
                                  <Mark
                                    key={charIdx}
                                    color={foundWinner ? "green.9" : "cyan.7"}
                                  >
                                    {char}
                                  </Mark>
                                );
                              }
                              return <span key={charIdx}>{char}</span>;
                            })}
                            {wordIdx < baseCorpus.split(" ").length - 1 && " "}
                          </span>
                        ))}
                      </Code>
                    </Paper>
                  </Stack>

                  {/* Live Leaderboard */}
                  <Stack gap={8}>
                    <Text size="sm" fw={500} c="white">
                      Live Frequency Count:
                    </Text>
                    <Table
                      striped
                      highlightOnHover
                      style={{
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      }}
                    >
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th style={{ color: "white" }}>Pair</Table.Th>
                          <Table.Th style={{ color: "white" }}>Count</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {Object.entries(liveCounts)
                          .sort(([, a], [, b]) => b - a)
                          .slice(0, 5)
                          .map(([pairKey, count]) => {
                            const [first, second] = pairKey.split(",");
                            const isWinner =
                              foundWinner &&
                              first === steps[scanningIteration].bestPair[0] &&
                              second === steps[scanningIteration].bestPair[1];
                            return (
                              <Table.Tr
                                key={pairKey}
                                style={{
                                  backgroundColor: isWinner
                                    ? "#2B8A3E"
                                    : undefined,
                                  fontWeight: isWinner ? "bold" : undefined,
                                }}
                              >
                                <Table.Td style={{ color: "white" }}>
                                  ({first}, {second})
                                </Table.Td>
                                <Table.Td style={{ color: "white" }}>
                                  <motion.span
                                    key={count}
                                    initial={{ scale: 1.3, color: "#51CF66" }}
                                    animate={{ scale: 1, color: "white" }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    {count}
                                  </motion.span>
                                </Table.Td>
                              </Table.Tr>
                            );
                          })}
                      </Table.Tbody>
                    </Table>
                  </Stack>

                  {foundWinner && (
                    <Center>
                      <Badge variant="filled" color="green" size="xl">
                        ✓ Winner Identified!
                      </Badge>
                    </Center>
                  )}
                </Stack>
              </Card>
            </motion.div>
          )}

          <AnimatePresence>
            {steps
              .filter((_, idx) => idx < currentStep)
              .map((step, idx) => (
                <motion.div
                  key={idx}
                  ref={(el) => {
                    iterationRefs.current[idx] = el;
                  }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <Card padding="lg" radius="md" withBorder>
                    <Stack gap={12}>
                      <Group justify="space-between">
                        <Badge variant="light" size="lg">
                          Iteration {step.iteration}
                        </Badge>
                        <Text size="sm" c="dimmed">
                          Most frequent pair: ({step.bestPair[0]},{" "}
                          {step.bestPair[1]}) - found{" "}
                          <strong>{step.frequency}</strong> times
                        </Text>
                      </Group>

                      {/* Frequency Table */}
                      <Stack gap={8}>
                        <Text size="sm" fw={500}>
                          Top 3 Most Frequent Pairs (Before Merge):
                        </Text>
                        <Table
                          striped
                          highlightOnHover
                          style={{
                            fontFamily:
                              "'JetBrains Mono', 'Fira Code', monospace",
                          }}
                        >
                          <Table.Thead>
                            <Table.Tr>
                              <Table.Th>Pair</Table.Th>
                              <Table.Th>Frequency</Table.Th>
                            </Table.Tr>
                          </Table.Thead>
                          <Table.Tbody>
                            {step.topPairs.map((p, i) => (
                              <Table.Tr key={i}>
                                <Table.Td>
                                  ({p.pair[0]}, {p.pair[1]})
                                </Table.Td>
                                <Table.Td>{p.frequency}</Table.Td>
                              </Table.Tr>
                            ))}
                          </Table.Tbody>
                        </Table>
                      </Stack>

                      <Stack gap={8}>
                        <Text size="sm" fw={500}>
                          New Merge:
                        </Text>
                        <Code
                          style={{
                            fontFamily:
                              "'JetBrains Mono', 'Fira Code', monospace",
                          }}
                        >
                          "{step.bestPair[0]}" + "{step.bestPair[1]}" →{" "}
                          <Mark color="blue.9">
                            "{step.bestPair[0] + step.bestPair[1]}"
                          </Mark>
                        </Code>
                      </Stack>

                      <Stack gap={8}>
                        <Text size="sm" fw={500}>
                          Updated Vocabulary ({step.vocab.length} tokens):
                        </Text>
                        <Code
                          block
                          style={{
                            fontFamily:
                              "'JetBrains Mono', 'Fira Code', monospace",
                            fontSize: "0.9rem",
                          }}
                        >
                          {step.vocab.sort().join(", ")}
                        </Code>
                      </Stack>

                      <Stack gap={8}>
                        <Text size="sm" fw={500}>
                          Corpus State:
                        </Text>
                        <Code
                          block
                          style={{
                            fontFamily:
                              "'JetBrains Mono', 'Fira Code', monospace",
                            fontSize: "0.9rem",
                          }}
                        >
                          {step.currentCorpus
                            .map((word) =>
                              word
                                .map((token) =>
                                  token === step.bestPair[0] + step.bestPair[1]
                                    ? `[${token}]`
                                    : token,
                                )
                                .join(""),
                            )
                            .join(" ")}
                        </Code>
                      </Stack>
                    </Stack>
                  </Card>
                </motion.div>
              ))}
          </AnimatePresence>

          {/* Test Button appears after training */}
          {isTrained && (
            <motion.div
              ref={testButtonRef}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Stack gap={16} align="center" py="xl">
                <Divider w="100%" />
                <Button
                  onClick={handleTest}
                  disabled={isTokenizing}
                  loading={isTokenizing}
                  variant="gradient"
                  gradient={{ from: "blue", to: "cyan", deg: 90 }}
                  size="lg"
                >
                  Test Tokenizer
                </Button>
                <Text size="sm" c="dimmed" ta="center">
                  Apply the learned BPE rules to a new test sentence
                </Text>
              </Stack>
            </motion.div>
          )}

          {/* Note about real LLMs */}
          {isTrained && (
            <Text size="xs" c="dimmed" ta="center" mt="md">
              <strong>Note:</strong> Real LLMs repeat this process thousands of
              times until they reach a target vocabulary size (e.g., 50,000
              tokens for GPT-2).
            </Text>
          )}
        </Stack>
      )}

      {/* Testing Area */}
      {isTokenizing && (
        <Stack gap={16} align="center">
          <Divider label="Tokenizing..." labelPosition="center" />
          <Loader size="md" />
          <Text size="sm" c="dimmed">
            Applying learned BPE rules to test sentence...
          </Text>
        </Stack>
      )}

      {isTesting && testTokens.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Stack gap={16}>
            <Divider label="Final Encoding" labelPosition="center" />

            <Card padding="lg" radius="md" withBorder bg="dark.7">
              <Stack gap={12}>
                <Text size="sm" fw={500}>
                  Test Sentence: <Code>{testSentence}</Code>
                </Text>
                <Text size="sm" fw={500}>
                  Tokenized Output:
                </Text>
                <Group gap={8}>
                  {testTokens.map((token, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1, duration: 0.3 }}
                    >
                      <Badge
                        variant={token === "<UNK>" ? "filled" : "light"}
                        color={token === "<UNK>" ? "red" : "blue"}
                        size="lg"
                        className={token === "<UNK>" ? "pulse-unk" : ""}
                        style={{
                          fontFamily:
                            "'JetBrains Mono', 'Fira Code', monospace",
                        }}
                      >
                        {token}
                      </Badge>
                    </motion.div>
                  ))}
                </Group>
                <Text size="xs" c="dimmed" mt={8}>
                  Notice how "freddy" breaks into tokens differently than
                  "fred"? The 'y' wasn't in the training corpus, so it's marked
                  as <Code>&lt;UNK&gt;</Code> (unknown). Similarly, 'a' is also
                  unknown. This is why LLMs sometimes struggle with rare names,
                  typos, or new words—they can only work with what they've seen
                  during training.
                </Text>
                {testTokens.includes("<UNK>") && (
                  <Text size="xs" c="yellow" mt={4}>
                    ⚠️ Found {testTokens.filter((t) => t === "<UNK>").length}{" "}
                    unknown character(s) not present in the training corpus.
                  </Text>
                )}
              </Stack>
            </Card>
          </Stack>
        </motion.div>
      )}
    </Stack>
  );
}

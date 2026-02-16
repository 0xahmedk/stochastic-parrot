import { Stack, Title, Text, Paper } from "@mantine/core";
import { ReactNode } from "react";

interface TokenizerLayoutProps {
  title: string;
  description: string;
  trainingControls: ReactNode;
  visualizationArea: ReactNode;
}

export function TokenizerLayout({
  title,
  description,
  trainingControls,
  visualizationArea,
}: TokenizerLayoutProps) {
  return (
    <Stack gap={32}>
      {/* Header */}
      <Stack gap={12}>
        <Title order={3} size="1.5rem" fw={600}>
          {title}
        </Title>
        <Text size="md" c="dimmed" lh={1.6}>
          {description}
        </Text>
      </Stack>

      {/* Control Panel */}
      <Paper p="lg" radius="md" withBorder>
        {trainingControls}
      </Paper>

      {/* Visualization Area */}
      {visualizationArea}
    </Stack>
  );
}

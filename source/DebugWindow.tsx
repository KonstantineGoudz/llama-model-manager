import React from 'react';
import { Box, Text } from 'ink';

export interface DebugWindowProps {
  logs: string[];
}

export const DebugWindow: React.FC<DebugWindowProps> = ({ logs }) => (
  <Box flexDirection="column" borderStyle="round" borderColor="yellow" padding={1} marginBottom={1}>
    <Text color="yellow">[Debug Log]</Text>
    {logs.length === 0 ? (
      <Text dimColor>No debug logs</Text>
    ) : (
      logs.slice(-10).map((log, idx) => (
        <Text key={idx} wrap="truncate-end">{log}</Text>
      ))
    )}
  </Box>
);

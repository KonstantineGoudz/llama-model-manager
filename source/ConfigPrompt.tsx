import React from 'react';
import {Text} from 'ink';

export interface ConfigPromptProps {
    chosen: string;
    configFile: string;
    selectedIndex?: number;
}

export function ConfigPrompt({chosen, configFile, selectedIndex = 0}: ConfigPromptProps) {
    const options = [
        { label: 'Edit config', color: 'cyan' },
        { label: 'Run with current config', color: 'green' }
    ];
    return (
        <Text>
            Selected model: <Text color="green">{chosen}</Text>{"\n"}
            Config: <Text color="yellow">{configFile}</Text>{"\n"}
            {options.map((opt, i) => (
                <Text key={opt.label} color={i === selectedIndex ? opt.color : undefined} bold={i === selectedIndex}>
                    {i === selectedIndex ? '> ' : '  '}{opt.label}{"\n"}
                </Text>
            ))}
            <Text dimColor>
                Use ↑/↓ to select, Enter to confirm
            </Text>
        </Text>
    );
}

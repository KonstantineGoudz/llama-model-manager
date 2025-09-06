import React from 'react';
import {Text} from 'ink';

export interface ModelSelectorProps {
    models: string[];
    selected: number;
}

export function ModelSelector({models, selected}: ModelSelectorProps) {
    return (
        <>
            <Text>Select a .gguf model (use ↑/↓ and Enter):</Text>
            {models.map((model, i) => (
                <Text key={model} color={i === selected ? 'green' : undefined}>
                    {i === selected ? '>' : ' '} {model}
                </Text>
            ))}
        </>
    );
}
